import ApiService from "@/services/ApiService";
import type { TimetablePeriod } from "@/types/academics";
import { timeToMinutes } from "@/utils/calendar";
import { getErrorMessage } from "@/utils/errors";
import { onChildChanged } from "@/utils/session";
import { useCallback, useEffect, useState } from "react";

export function useTimetable(dateKey: string) {
  const [cache, setCache] = useState<Record<string, TimetablePeriod[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);

  // Loads one date into the cache. Returns an error message, or null.
  const fetchDay = useCallback(async (key: string): Promise<string | null> => {
    try {
      const response = await ApiService.getTimetableByDate(key);
      const periods = [...(response.data?.timetable ?? [])].sort(
        (a, b) => timeToMinutes(a.timeFrom) - timeToMinutes(b.timeFrom)
      );
      setCache((previous) => ({ ...previous, [key]: periods }));
      setErrors((previous) => {
        const next = { ...previous };
        delete next[key];
        return next;
      });
      return null;
    } catch (e) {
      return getErrorMessage(
        e,
        "Could not load the timetable. Please try again."
      );
    }
  }, []);

  const hasCached = cache[dateKey] !== undefined;
  const hasError = errors[dateKey] !== undefined;

  // Load a date the first time it is shown.
  useEffect(() => {
    if (hasCached || hasError) return;
    fetchDay(dateKey).then((message) => {
      if (message) {
        setErrors((previous) => ({ ...previous, [dateKey]: message }));
      }
    });
  }, [dateKey, hasCached, hasError, fetchDay]);

  // A different child has a different timetable: forget everything.
  useEffect(() => {
    return onChildChanged(() => {
      setCache({});
      setErrors({});
    });
  }, []);

  const retry = useCallback(() => {
    setErrors((previous) => {
      const next = { ...previous };
      delete next[dateKey];
      return next;
    });
  }, [dateKey]);

  // Returns an error message, or null on success.
  const refresh = useCallback(async () => {
    setRefreshing(true);
    const message = await fetchDay(dateKey);
    setRefreshing(false);
    return message;
  }, [dateKey, fetchDay]);

  return {
    periods: cache[dateKey] ?? null,
    loading: !hasCached && !hasError,
    error: errors[dateKey] ?? null,
    refreshing,
    refresh,
    retry,
  };
}