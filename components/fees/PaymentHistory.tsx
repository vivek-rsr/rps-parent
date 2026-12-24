import { AppText, Button } from "@/components/ui";
import type { PaidOrder } from "@/types/fees";
import { isReceiptSupported } from "@/utils/fees";
import { formatDate } from "@/utils/format";
import { formatMoney } from "@/utils/money";
import { StyleSheet, View } from "react-native";

type Props = {
  orders: PaidOrder[];
  busyOrderId?: string | null;
  onReceipt: (order: PaidOrder) => void;
  bare?: boolean;
};

export default function PaymentHistory({
  orders,
  busyOrderId = null,
  onReceipt,
  bare = false,
}: Props) {
  return (
    <View style={bare ? undefined : styles.card}>
      {orders.map((order, index) => {
        const split =
          order.breakdown.length > 1
            ? order.breakdown
                .map((part) => `${part.type} ${formatMoney(part.amount)}`)
                .join(" · ")
            : "";
        const isLast = index === orders.length - 1;
        const supported = isReceiptSupported(order.orderId);

        return (
          <View
            key={order.orderId}
            style={[styles.row, !isLast && styles.rowDivider]}
          >
            <View style={styles.headerRow}>
              <View style={styles.headerLeft}>
                <View style={styles.orderBadge}>
                  <AppText style={styles.orderBadgeText} numberOfLines={1}>
                    #{order.orderId}
                  </AppText>
                </View>
                <AppText variant="caption" tone="muted" numberOfLines={1}>
                  {formatDate(order.date) || "Date not available"}
                </AppText>
              </View>

              <AppText variant="bodyBold" style={styles.amount}>
                {formatMoney(order.amount)}
              </AppText>
            </View>

            {split ? (
              <View style={styles.splitBox}>
                <AppText variant="caption" tone="muted" numberOfLines={2}>
                  {split}
                </AppText>
              </View>
            ) : null}

            <View style={styles.receiptRow}>
              {supported ? (
                <Button
                  title="Receipt"
                  variant="secondary"
                  size="sm"
                  fullWidth={false}
                  icon="file-download-outline"
                  loading={busyOrderId === order.orderId}
                  disabled={busyOrderId !== null}
                  onPress={() => onReceipt(order)}
                />
              ) : (
                <View style={styles.unsupportedRow}>
                  <View style={styles.unsupportedDot} />
                  <AppText variant="caption" tone="muted" style={{ marginLeft: 6 }}>
                    Receipt not available for this payment
                  </AppText>
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    paddingHorizontal: 12,
  },
  row: { paddingVertical: 14 },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(15,23,42,0.06)",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flex: 1, paddingRight: 12 },
  orderBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E8F4FD",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 4,
  },
  orderBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0284C7",
    letterSpacing: 0.3,
  },
  amount: { fontSize: 15.5, fontWeight: "800", color: "#0F172A" },
  splitBox: {
    marginTop: 8,
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  receiptRow: { marginTop: 10, flexDirection: "row", alignItems: "center" },
  unsupportedRow: { flexDirection: "row", alignItems: "center" },
  unsupportedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
  },
});