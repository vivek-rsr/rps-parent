import ApiService from "@/services/ApiService";
import type { AppNotification } from "@/types/notification";
import { getErrorMessage } from "@/utils/errors";
import { onChildChanged } from "@/utils/session";
import { useCallback, useEffect, useState } from "react";

const PAGE_SIZE = 10;

export function useNotifications() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Returns an error message, or null on success.
  const loadFirstPage = useCallback(async (): Promise<string | null> => {
    const unreadRequest = ApiService.getUnreadCount().then(
      (response) => response.data?.unread_count ?? null,
      () => null
    );

    try {
      const response = await ApiService.getNotifications({ limit: PAGE_SIZE });
      const page = response.data;
      setItems(page?.notifications ?? []);
      setHasMore(!!page?.hasMore);
      setNextCursor(page?.nextCursor ?? null);
      setUnreadCount((await unreadRequest) ?? page?.unread_count ?? 0);
      return null;
    } catch (e) {
      return getErrorMessage(
        e,
        "Could not load notifications. Please try again."
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadFirstPage().then((message) => {
      if (!active) return;
      setError(message);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadFirstPage]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const message = await loadFirstPage();
    setRefreshing(false);
    if (message === null) setError(null);
    return message;
  }, [loadFirstPage]);

  const retry = useCallback(async () => {
    setLoading(true);
    setError(null);
    const message = await loadFirstPage();
    setError(message);
    setLoading(false);
  }, [loadFirstPage]);

  // When the parent switches to another child, reload from scratch.
  useEffect(() => {
    return onChildChanged(() => {
      void retry();
    });
  }, [retry]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore || nextCursor === null) return;

    setLoadingMore(true);
    try {
      const response = await ApiService.getNotifications({
        limit: PAGE_SIZE,
        lastId: nextCursor,
      });
      const page = response.data;
      setItems((previous) => {
        const known = new Set(previous.map((item) => item.id));
        const fresh = (page?.notifications ?? []).filter(
          (item) => !known.has(item.id)
        );
        return [...previous, ...fresh];
      });
      setHasMore(!!page?.hasMore);
      setNextCursor(page?.nextCursor ?? null);
    } catch {
      // Keep what is on screen; scrolling to the bottom tries again.
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, nextCursor]);

  // Updates the screen straight away and undoes it if the server refuses.
  const markRead = useCallback(
    async (id: number) => {
      const target = items.find((item) => item.id === id);
      if (!target || target.read_status === 1) return;

      setItems((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, read_status: 1 } : item
        )
      );
      setUnreadCount((count) => Math.max(0, count - 1));

      try {
        await ApiService.markNotificationRead(id);
      } catch {
        setItems((previous) =>
          previous.map((item) =>
            item.id === id ? { ...item, read_status: 0 } : item
          )
        );
        setUnreadCount((count) => count + 1);
      }
    },
    [items]
  );

  // Returns true on success.
  const markAllRead = useCallback(async (): Promise<boolean> => {
    if (markingAll || unreadCount === 0) return true;

    setMarkingAll(true);
    try {
      await ApiService.markAllNotificationsRead();
      setItems((previous) =>
        previous.map((item) => ({ ...item, read_status: 1 }))
      );
      setUnreadCount(0);
      return true;
    } catch {
      return false;
    } finally {
      setMarkingAll(false);
    }
  }, [markingAll, unreadCount]);

  return {
    items,
    unreadCount,
    loading,
    refreshing,
    loadingMore,
    markingAll,
    error,
    refresh,
    retry,
    loadMore,
    markRead,
    markAllRead,
  };
}