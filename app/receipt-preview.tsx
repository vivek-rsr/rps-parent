import {
  Button,
  EmptyState,
  Header,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import {
  printReceipt,
  renderReceiptHtml,
  shareReceipt,
} from "@/services/ReceiptService";
import type { ReceiptOrder } from "@/utils/receipt-html";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";

function parseOrder(raw?: string): ReceiptOrder | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return value &&
      typeof value.orderId === "string" &&
      typeof value.amount === "number"
      ? (value as ReceiptOrder)
      : null;
  } catch {
    return null;
  }
}

export default function ReceiptPreviewScreen() {
  const { order: raw } = useLocalSearchParams<{ order?: string }>();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<"share" | "print" | null>(null);

  const order = useMemo(() => parseOrder(raw), [raw]);
  const html = useMemo(() => (order ? renderReceiptHtml(order) : ""), [order]);

  if (!order) {
    return (
      <Screen>
        <Header title="Receipt" />
        <EmptyState
          fullScreen
          icon="file-alert-outline"
          title="Receipt not found"
          message="Go back and open it from the payment history again."
        />
      </Screen>
    );
  }

  const run = async (kind: "share" | "print") => {
    if (busy) return;
    setBusy(kind);
    try {
      if (kind === "share") await shareReceipt(order);
      else await printReceipt(order);
    } catch (error) {
      if (__DEV__) console.warn("Receipt failed:", error);
      // In development the reason is added to the message, to find the cause.
      const detail =
        __DEV__ && error instanceof Error ? ` (${error.message})` : "";
      toast.show(
        `Could not create the receipt. Please try again.${detail}`,
        "error"
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen padded={false}>
      <View className="px-4">
        <Header title="Receipt" subtitle={`Order #${order.orderId}`} />
      </View>

      <View className="flex-1 bg-white">
        <WebView
          source={{ html }}
          originWhitelist={["*"]}
          javaScriptEnabled={false}
          textZoom={100}
          onLoadEnd={() => setLoading(false)}
          style={{ flex: 1, backgroundColor: "#FFFFFF" }}
        />

        {loading ? (
          <View className="absolute inset-0 bg-background">
            <Loader message="Preparing receipt" />
          </View>
        ) : null}
      </View>

      <View className="flex-row gap-3 border-t border-line bg-surface px-4 py-3">
        <View className="flex-1">
          <Button
            title="Print"
            variant="outline"
            icon="printer-outline"
            loading={busy === "print"}
            disabled={busy !== null}
            onPress={() => run("print")}
          />
        </View>
        <View style={{ flex: 1.4 }}>
          <Button
            title="Share or save PDF"
            icon="share-variant-outline"
            loading={busy === "share"}
            disabled={busy !== null}
            onPress={() => run("share")}
          />
        </View>
      </View>
    </Screen>
  );
}