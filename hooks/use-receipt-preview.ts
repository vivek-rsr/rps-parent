import type { FeeOverview, PaidOrder } from "@/types/fees";
import { toReceiptOrder } from "@/utils/fees";
import { useRouter } from "expo-router";
import { useCallback } from "react";

// Opens the receipt preview screen for a paid order.
export function useReceiptPreview() {
  const router = useRouter();

  return useCallback(
    (overview: FeeOverview, order: PaidOrder) => {
      router.push({
        pathname: "/receipt-preview",
        params: { order: JSON.stringify(toReceiptOrder(overview, order)) },
      });
    },
    [router]
  );
}