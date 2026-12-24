import { AppText, Icon, type IconName } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { HomeworkAttachment } from "@/types/homework";
import { formatAttachmentMeta } from "@/utils/homework";
import { getPdfViewerUrl } from "@/utils/url";
import { Image } from "expo-image";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { WebView } from "react-native-webview";

const KIND_ICON: Record<HomeworkAttachment["kind"], IconName> = {
  pdf: "file-pdf-box",
  image: "image-outline",
  file: "file-document-outline",
};

type Props = {
  attachment: HomeworkAttachment;
  onPress: () => void;
  showPreview?: boolean;
  previewHeight?: number;
  className?: string;
};

export default function AttachmentPreview({
  attachment,
  onPress,
  showPreview = true,
  previewHeight = 150,
  className = "",
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const available = attachment.url !== "";
  const hasThumbnail = showPreview && available && attachment.kind !== "file";
  const isPdf = attachment.kind === "pdf";

  return (
    <Pressable
      onPress={onPress}
      disabled={!available}
      accessibilityRole="button"
      accessibilityLabel={`Open ${attachment.name}`}
      className={`overflow-hidden rounded-2xl border border-line bg-background ${
        available ? "active:opacity-90" : "opacity-70"
      } ${className}`}
    >
      {hasThumbnail ? (
        <View style={{ height: previewHeight, backgroundColor: Colors.border }}>
          {failed ? (
            <View className="flex-1 items-center justify-center">
              <Icon name={KIND_ICON[attachment.kind]} size={40} color={Colors.silver} />
              <AppText variant="caption" tone="muted" className="mt-1">
                Preview not available
              </AppText>
            </View>
          ) : (
            // Touches go to the card, so a tap opens the file.
            <View pointerEvents="none" style={{ flex: 1 }}>
              {isPdf ? (
                <WebView
                  source={{ uri: getPdfViewerUrl(attachment.url) }}
                  originWhitelist={["https://*"]}
                  scrollEnabled={false}
                  nestedScrollEnabled={false}
                  javaScriptEnabled
                  domStorageEnabled
                  onLoadEnd={() => setLoaded(true)}
                  onError={() => setFailed(true)}
                  onHttpError={() => setFailed(true)}
                  style={{ flex: 1, backgroundColor: Colors.border }}
                />
              ) : (
                <Image
                  source={{ uri: attachment.url }}
                  style={{ flex: 1 }}
                  contentFit="cover"
                  onLoad={() => setLoaded(true)}
                  onError={() => setFailed(true)}
                />
              )}
            </View>
          )}

          {!loaded && !failed ? (
            <View className="absolute inset-0 items-center justify-center">
              <ActivityIndicator color={Colors.primary} />
            </View>
          ) : null}

          <View className="absolute bottom-2 right-2 rounded-full bg-black/60 px-3 py-1.5">
            <Text style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "700" }}>
              TAP TO PREVIEW
            </Text>
          </View>
        </View>
      ) : null}

      <View
        className={`flex-row items-center bg-surface p-3 ${
          hasThumbnail ? "border-t border-line" : ""
        }`}
      >
        <View
          className={`h-11 w-11 items-center justify-center rounded-xl ${
            isPdf ? "bg-danger-soft" : "bg-primary-soft"
          }`}
        >
          <Icon
            name={KIND_ICON[attachment.kind]}
            size={26}
            color={isPdf ? Colors.danger : Colors.primaryDark}
          />
        </View>

        <View className="ml-3 flex-1">
          <AppText variant="caption" className="font-bold" numberOfLines={1}>
            {attachment.name}
          </AppText>
          <AppText variant="caption" tone="muted">
            {available ? formatAttachmentMeta(attachment) : "File not available yet"}
          </AppText>
        </View>

        <View className="h-9 w-9 items-center justify-center rounded-full bg-background">
          <Icon
            name={
              !available
                ? "alert-circle-outline"
                : attachment.kind === "file"
                ? "open-in-new"
                : "eye-outline"
            }
            size={20}
            color={available ? Colors.primaryDark : Colors.silver}
          />
        </View>
      </View>
    </Pressable>
  );
}