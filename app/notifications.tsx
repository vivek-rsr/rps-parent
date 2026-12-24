import NotificationItem from "@/components/notifications/NotificationItem";
import {
  AppText,
  Button,
  EmptyState,
  ErrorState,
  Header,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useNotifications } from "@/hooks/use-notifications";
import type { AppNotification } from "@/types/notification";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from "react-native";

type Filter = "all" | "unread";

export default function NotificationsScreen() {
  const router = useRouter();
  const toast = useToast();
  const {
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
  } = useNotifications();
  const [filter, setFilter] = useState<Filter>("all");

  const visible =
    filter === "unread" ? items.filter((item) => item.read_status !== 1) : items;

  const handleOpen = (notification: AppNotification) => {
    void markRead(notification.id);
    router.push({
      pathname: "/notification-detail",
      params: { notification: JSON.stringify(notification) },
    });
  };

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  const handleMarkAll = async () => {
    const ok = await markAllRead();
    if (!ok) toast.show("Could not mark all as read. Please try again.", "error");
  };

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    {
      key: "unread",
      label: unreadCount > 0 ? `Unread (${unreadCount})` : "Unread",
    },
  ];

  return (
    <Screen>
      <Header
        title="Notifications"
        right={
          unreadCount > 0 ? (
            <Button
              title="Mark all read"
              variant="ghost"
              size="sm"
              fullWidth={false}
              loading={markingAll}
              onPress={handleMarkAll}
            />
          ) : undefined
        }
      />

      <View className="mb-3 flex-row gap-2">
        {filters.map((item) => {
          const selected = filter === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setFilter(item.key)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              className={`rounded-full px-4 py-2 ${
                selected ? "bg-primary" : "border border-line bg-surface"
              }`}
            >
              <AppText
                variant="caption"
                tone={selected ? "inverse" : "default"}
                className="font-semibold"
              >
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <Loader message="Loading notifications" />
      ) : error && items.length === 0 ? (
        <ErrorState fullScreen message={error} onRetry={retry} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <NotificationItem notification={item} onPress={handleOpen} />
          )}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={
            filter === "unread" ? (
              <EmptyState
                fullScreen
                icon="bell-check-outline"
                title="You are all caught up"
                message="There are no unread notifications."
              />
            ) : (
              <EmptyState
                fullScreen
                icon="bell-off-outline"
                title="No notifications yet"
                message="Updates from the school will appear here."
              />
            )
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                color={Colors.primary}
                style={{ marginVertical: 16 }}
              />
            ) : null
          }
        />
      )}
    </Screen>
  );
}