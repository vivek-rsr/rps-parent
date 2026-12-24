import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { AppNotification } from "@/types/notification";
import { formatRelativeTime } from "@/utils/format";
import { getNotificationIcon } from "@/utils/notification";
import { Pressable, View } from "react-native";

type Props = {
  notification: AppNotification;
  onPress: (notification: AppNotification) => void;
};

export default function NotificationItem({ notification, onPress }: Props) {
  const unread = notification.read_status !== 1;

  return (
    <Pressable
      onPress={() => onPress(notification)}
      accessibilityRole="button"
      accessibilityLabel={`${unread ? "Unread. " : ""}${notification.heading}`}
      className={`mb-3 flex-row rounded-2xl border p-4 active:opacity-80 ${
        unread ? "border-primary-soft bg-primary-soft" : "border-line bg-surface"
      }`}
    >
      <View
        className={`mr-3 h-11 w-11 items-center justify-center rounded-full ${
          unread ? "bg-surface" : "bg-line"
        }`}
      >
        <Icon
          name={getNotificationIcon(notification.icon)}
          size={22}
          color={unread ? Colors.primaryDark : Colors.textMuted}
        />
      </View>

      <View className="flex-1">
        <AppText variant={unread ? "bodyBold" : "body"} numberOfLines={2}>
          {notification.heading}
        </AppText>
        {notification.sub_heading ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {notification.sub_heading}
          </AppText>
        ) : null}
        <AppText variant="caption" tone="muted" className="mt-1" numberOfLines={2}>
          {notification.description}
        </AppText>
        <AppText variant="caption" tone="muted" className="mt-2">
          {formatRelativeTime(notification.sent_at)}
        </AppText>
      </View>

      {unread ? (
        <View className="ml-2 mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
      ) : null}
    </Pressable>
  );
}