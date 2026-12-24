import { AppText, Button } from "@/components/ui";
import { formatMoney } from "@/utils/money";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";

type Props = {
  count: number;
  total: number;
  fine: number;
  labels: string[];
  onPay: () => void;
  onClear: () => void;
};

export default function PayBar({
  count,
  total,
  fine,
  labels,
  onPay,
  onClear,
}: Props) {
  const range =
    labels.length > 1
      ? `${labels[0]} to ${labels[labels.length - 1]}`
      : labels[0] ?? "";

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      exiting={SlideOutDown.duration(180)}
      style={styles.wrap}
    >
      <View style={styles.card}>
        <LinearGradient
          colors={["rgba(255,255,255,0.9)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 0.8 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.topRow}>
          <View style={styles.summaryCol}>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {count} {count === 1 ? "month" : "months"} selected
              {range ? ` · ${range}` : ""}
            </AppText>
            <AppText variant="h2" style={styles.totalValue}>
              {formatMoney(total)}
            </AppText>
            {fine > 0 ? (
              <View style={styles.fineRow}>
                <View style={styles.fineDot} />
                <AppText variant="caption" tone="danger" style={{ marginLeft: 5 }}>
                  Includes {formatMoney(fine)} late fine
                </AppText>
              </View>
            ) : null}
          </View>

          <Pressable
            onPress={onClear}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear selection"
            style={({ pressed }) => [
              styles.clearBtn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <AppText
              variant="caption"
              className="font-bold"
              style={{ color: "#0284C7" }}
            >
              Clear
            </AppText>
          </Pressable>
        </View>

        <View style={styles.payBtnWrap}>
          <Button title="Pay now" icon="credit-card-outline" onPress={onPay} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 16,
  },
  card: {
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
    paddingHorizontal: 16,
    paddingVertical: 14,
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  summaryCol: { flex: 1, paddingRight: 12 },
  totalValue: { fontSize: 22, fontWeight: "800", color: "#0F172A", marginTop: 2 },
  fineRow: { flexDirection: "row", alignItems: "center", marginTop: 3 },
  fineDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#E11D48" },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#E8F4FD",
  },
  payBtnWrap: { marginTop: 12 },
});