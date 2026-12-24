import { getErrorMessage } from "@/utils/errors";
import { onChildChanged } from "@/utils/session";
import { useCallback, useEffect, useState } from "react";

// Loads data once, and supports pull-to-refresh and retry. It reloads
// automatically when the parent switches to another child.
// `fetcher` must be a stable function (defined outside the component).
export function useApiData<T>(fetcher: () => Promise<T>, errorMessage: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Returns an error message, or null on success. Data already on screen
  // is kept when a refresh fails.
  const load = useCallback(async (): Promise<string | null> => {
    try {
      setData(await fetcher());
      return null;
    } catch (e) {
      return getErrorMessage(e, errorMessage);
    }
  }, [fetcher, errorMessage]);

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

  useEffect(() => {
    return onChildChanged(() => {
      void retry();
    });
  }, [retry]);

  return { data, loading, refreshing, error, refresh, retry };
}