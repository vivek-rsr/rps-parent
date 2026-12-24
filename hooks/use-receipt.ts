import { useToast } from "@/components/ui";
import { shareReceipt } from "@/services/ReceiptService";
import type { FeeOverview, PaidOrder } from "@/types/fees";
import { toReceiptOrder } from "@/utils/fees";
import { useCallback, useState } from "react";

export function useReceipt() {
  const toast = useToast();
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  const shareOrderReceipt = useCallback(
    async (overview: FeeOverview, order: PaidOrder) => {
      if (busyOrderId) return;
      setBusyOrderId(order.orderId);
      try {
        await shareReceipt(toReceiptOrder(overview, order));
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
        setBusyOrderId(null);
      }
    },
    [busyOrderId, toast]
  );

  return { busyOrderId, shareOrderReceipt };
}