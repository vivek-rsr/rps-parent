import {
  AppText,
  Button,
  EmptyState,
  Header,
  Loader,
  Screen,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useOpenLink } from "@/hooks/use-open-link";
import { useShareFile } from "@/hooks/use-share-file";
import { getPdfViewerUrl, isHttpUrl } from "@/utils/url";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";

export default function PdfViewerScreen() {
  const { url, name, title, meta } = useLocalSearchParams<{
    url?: string;
    name?: string;
    title?: string;
    meta?: string;
  }>();
  const { openExternal } = useOpenLink();
  const { shareFile, sharing } = useShareFile();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  if (!isHttpUrl(url)) return <Redirect href="/home" />;

  const fileName = name || "document.pdf";

  return (
    <Screen padded={false}>
      <View className="px-4">
        <Header title={fileName} subtitle="PDF Document" />
      </View>

      {title ? (
        <View className="border-y border-line bg-surface px-4 py-3">
          <AppText variant="bodyBold" numberOfLines={2}>
            {title}
          </AppText>
          {meta ? (
            <AppText variant="caption" tone="muted" className="mt-0.5">
              {meta}
            </AppText>
          ) : null}
        </View>
      ) : null}

      <View className="flex-1 bg-line">
        {failed ? (
          <EmptyState
            fullScreen
            icon="file-alert-outline"
            title="Could not open the preview"
            message="You can still open the file in your browser."
            actionLabel="Open in browser"
            onAction={() => openExternal(url)}
          />
        ) : (
          <WebView
            source={{ uri: getPdfViewerUrl(url) }}
            originWhitelist={["https://*"]}
            javaScriptEnabled
            domStorageEnabled
            onLoadEnd={() => setLoading(false)}
            onError={() => setFailed(true)}
            onHttpError={() => setFailed(true)}
            style={{ flex: 1, backgroundColor: Colors.border }}
          />
        )}

        {loading && !failed ? (
          <View className="absolute inset-0 bg-line">
            <Loader message="Loading PDF preview..." />
          </View>
        ) : null}
      </View>

      <View className="flex-row gap-3 border-t border-line bg-surface px-4 py-3">
        <View className="flex-1">
          <Button
            title="Open in browser"
            variant="outline"
            icon="open-in-new"
            onPress={() => openExternal(url)}
          />
        </View>
        <View style={{ flex: 1.4 }}>
          <Button
            title="Share or save"
            icon="share-variant-outline"
            loading={sharing}
            onPress={() => shareFile(url, fileName)}
          />
        </View>
      </View>
    </Screen>
  );
}