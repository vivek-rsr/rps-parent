import ApiService from "@/services/ApiService";
import type { DashboardData } from "@/types/dashboard";
import { getErrorMessage } from "@/utils/errors";
import { onChildChanged, saveSelectedStudent } from "@/utils/session";
import { useCallback, useEffect, useState } from "react";

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The bell badge is optional: it can never make the dashboard fail.
  const refreshUnread = useCallback(async () => {
    try {
      const response = await ApiService.getUnreadCount();
      setUnreadCount(response.data?.unread_count ?? 0);
    } catch {
      // keep the old badge
    }
  }, []);

  // Returns an error message, or null on success. Data already on screen
  // is kept when a refresh fails.
  const load = useCallback(async (): Promise<string | null> => {
    const unreadRequest = refreshUnread();

    let message: string | null = null;
    try {
      const response = await ApiService.getDashboard();
      setData(response.data);

      const student = response.data?.student;
      if (student) {
        void saveSelectedStudent(
          {
            id: student.id,
            name: student.stud_name,
            profile: student.stud_profile_pic ?? null,
          },
          { silent: true }
        );
      }
    } catch (e) {
      message = getErrorMessage(
        e,
        "Could not load the dashboard. Please try again."
      );
    }

    await unreadRequest;
    return message;
  }, [refreshUnread]);

  useEffect(() => {
    let active = true;
    load().then((message) => {
      if (!active) return;
      setError(message);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const message = await load();
    setRefreshing(false);
    if (message === null) setError(null);
    return message;
  }, [load]);

  const retry = useCallback(async () => {
    setLoading(true);
    setError(null);
    const message = await load();
    setError(message);
    setLoading(false);
  }, [load]);

  // When the parent switches to another child, reload from scratch.
  useEffect(() => {
    return onChildChanged(() => {
      void retry();
    });
  }, [retry]);

  return {
    data,
    unreadCount,
    loading,
    refreshing,
    error,
    refresh,
    retry,
    refreshUnread,
  };
}