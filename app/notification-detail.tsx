import { AppText, Card, EmptyState, Header, Icon, Screen } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useOpenLink } from "@/hooks/use-open-link";
import type { AppNotification } from "@/types/notification";
import { formatRelativeTime } from "@/utils/format";
import { getMediaKind, getNotificationIcon } from "@/utils/notification";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

function parseNotification(raw?: string): AppNotification | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return value && typeof value.heading === "string"
      ? (value as AppNotification)
      : null;
  } catch {
    return null;
  }
}

export default function NotificationDetailScreen() {
  const { notification: raw } = useLocalSearchParams<{ notification?: string }>();
  const { openWeb, openExternal } = useOpenLink();
  const [bannerFailed, setBannerFailed] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);

  const notification = parseNotification(raw);

  if (!notification) {
    return (
      <Screen>
        <Header title="Notification" />
        <EmptyState
          fullScreen
          icon="bell-off-outline"
          title="Notification not found"
          message="Go back and open it from the list again."
        />
      </Screen>
    );
  }

  const kind = getMediaKind(notification.media);
  const showMediaImage =
    !!notification.media && kind === "image" && !mediaFailed;
  const showMediaLink = !!notification.media && !showMediaImage;

  return (
    <Screen scroll>
      <Header title="Notification" />

      {notification.image_url && !bannerFailed ? (
        <Pressable
          onPress={() => openWeb(notification.image_url!)}
          accessibilityRole="imagebutton"
          accessibilityLabel="Open notification image"
          className="mb-4 overflow-hidden rounded-2xl"
        >
          <Image
            source={{ uri: notification.image_url }}
            style={{ width: "100%", height: 180 }}
            contentFit="cover"
            onError={() => setBannerFailed(true)}
          />
        </Pressable>
      ) : null}

      <Card className="mb-4">
        <View className="mb-3 flex-row items-center">
          <View className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-primary-soft">
            <Icon
              name={getNotificationIcon(notification.icon)}
              size={22}
              color={Colors.primaryDark}
            />
          </View>
          <AppText variant="caption" tone="muted">
            {formatRelativeTime(notification.sent_at)}
          </AppText>
        </View>

        <AppText variant="h2">{notification.heading}</AppText>
        {notification.sub_heading ? (
          <AppText tone="muted" className="mt-1">
            {notification.sub_heading}
          </AppText>
        ) : null}

        <AppText className="mt-4" selectable>
          {notification.description}
        </AppText>
      </Card>

      {showMediaImage ? (
        <Pressable
          onPress={() => openWeb(notification.media!)}
          accessibilityRole="imagebutton"
          accessibilityLabel="Open attachment"
          className="overflow-hidden rounded-2xl"
        >
          <Image
            source={{ uri: notification.media! }}
            style={{ width: "100%", height: 220 }}
            contentFit="cover"
            onError={() => setMediaFailed(true)}
          />
        </Pressable>
      ) : null}

      {showMediaLink ? (
        <Card
          onPress={() => openExternal(notification.media!)}
          accessibilityLabel="Open attachment"
        >
          <View className="flex-row items-center">
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-primary-soft">
              <Icon
                name={kind === "pdf" ? "file-pdf-box" : "paperclip"}
                size={22}
                color={Colors.primaryDark}
              />
            </View>
            <View className="flex-1">
              <AppText variant="bodyBold">
                {kind === "pdf" ? "PDF attachment" : "Attachment"}
              </AppText>
              <AppText variant="caption" tone="muted">
                Tap to open
              </AppText>
            </View>
            <Icon name="open-in-new" size={20} color={Colors.silver} />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}