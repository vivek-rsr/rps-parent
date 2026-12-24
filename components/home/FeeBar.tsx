import ProgressBar from "@/components/academics/ProgressBar";
import FeePill from "@/components/fees/FeePill";
import { AppText, Button, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { FeeOverview, PaidOrder } from "@/types/fees";
import { isReceiptSupported } from "@/utils/fees";
import { formatDate } from "@/utils/format";
import { formatMoney } from "@/utils/money";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native"; // ← added Text
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

type Props = {
  overview: FeeOverview;
  onPress: () => void;
  onReceipt: (order: PaidOrder) => void;
  receiptBusy?: boolean;
  className?: string;
};

// ── IMAGE PLACEHOLDER ────────────────────────────────────────────────
// Replace with your real 3D asset when ready:
const FEE_IMAGE = require("@/assets/images/features/fees.png");
// const FEE_IMAGE: number | null = null;

const SPRING = { damping: 16, stiffness: 260, mass: 0.7 };

const STATE = {
  cleared: { bg: "#F0FDF4", border: "#BBF7D0", accent: "#16A34A", soft: "#DCFCE7" },
  overdue: { bg: "#FFF5F5", border: "#FECACA", accent: "#DC2626", soft: "#FEE2E2" },
  normal:  { bg: "#F5F9FF", border: "#D6E6FA", accent: "#0284C7", soft: "#E0F0FE" },
};

function FeeBar({
  overview,
  onPress,
  onReceipt,
  receiptBusy = false,
  className = "",
}: Props) {
  // ---- UNCHANGED LOGIC ----
  const { balance, totalFee, totalPaid, nextDue, installments, paidOrders } =
    overview;
  const cleared = balance === 0 && installments.length > 0;
  const overdue = nextDue?.status === "Overdue";
  const percentPaid = totalFee > 0 ? (totalPaid / totalFee) * 100 : 0;
  const latest = paidOrders[0];
  const canReceipt = !!latest && isReceiptSupported(latest.orderId);

  const theme = cleared ? STATE.cleared : overdue ? STATE.overdue : STATE.normal;

  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(2, { duration: 1600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [float]);
  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }],
  }));

  const press = useSharedValue(0);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.value * 0.02 }],
  }));

  return (
    <Animated.View
      style={[
        styles.outer,
        {
          backgroundColor: theme.bg,
          borderColor: theme.border,
          shadowColor: theme.accent,
        },
        pressStyle,
      ]}
      className={className}
    >
      <View style={styles.inner}>
        <LinearGradient
          colors={["rgba(255,255,255,0.9)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 0.8 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <Pressable
          onPress={onPress}
          onPressIn={() => {
            press.value = withSpring(1, SPRING);
          }}
          onPressOut={() => {
            press.value = withSpring(0, SPRING);
          }}
          accessibilityRole="button"
          accessibilityLabel="Open fees"
        >
          <View className="flex-row items-center">
            <Animated.View style={[styles.artWrap, floatStyle]}>
              <View
                style={[styles.artHalo, { backgroundColor: theme.soft }]}
                pointerEvents="none"
              />
              {FEE_IMAGE ? (
                <Image
                  source={FEE_IMAGE}
                  style={styles.artImage}
                  contentFit="contain"
                  transition={150}
                />
              ) : (
                <View style={styles.artPlaceholder}>
                  <Text style={styles.artEmoji}>💰</Text>
                </View>
              )}
            </Animated.View>

            <View className="ml-3 flex-1">
              <AppText className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Fees
              </AppText>
              <AppText
                variant="h3"
                tone={cleared ? "primary" : overdue ? "danger" : "default"}
                numberOfLines={1}
              >
                {cleared ? "All fees paid" : `${formatMoney(balance)} due`}
              </AppText>
            </View>

            {nextDue ? <FeePill status={nextDue.status} /> : null}
            <View className="ml-1">
              <Icon name="chevron-right" size={22} color={Colors.silver} />
            </View>
          </View>

          <View style={styles.progressWrap}>
            <ProgressBar value={percentPaid} tone="success" />
          </View>

          {nextDue ? (
            <AppText variant="caption" tone="muted" className="mt-2">
              Next: {formatMoney(nextDue.payable)} · {nextDue.label}
              {nextDue.dueDate ? ` · due ${formatDate(nextDue.dueDate)}` : ""}
            </AppText>
          ) : null}
        </Pressable>

        {latest && canReceipt ? (
          <View style={styles.receiptRow}>
            <View className="flex-1 pr-3">
              <AppText variant="caption" tone="muted">
                Latest payment
              </AppText>
              <AppText variant="bodyBold" numberOfLines={1}>
                {formatMoney(latest.amount)}
                {latest.date ? ` · ${formatDate(latest.date)}` : ""}
              </AppText>
            </View>
            <Button
              title="Receipt"
              variant="secondary"
              size="sm"
              fullWidth={false}
              icon="file-download-outline"
              loading={receiptBusy}
              onPress={() => onReceipt(latest)}
            />
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}

const RADIUS = 24;

const styles = StyleSheet.create({
  outer: {
    borderRadius: RADIUS,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  inner: {
    borderRadius: RADIUS,
    overflow: "hidden",
    padding: 16,
  },
  artWrap: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  artHalo: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  artImage: {
    width: 54,
    height: 54,
  },
  artPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  artEmoji: {
    fontSize: 26,
  },
  progressWrap: {
    marginTop: 12,
    borderRadius: 999,
    overflow: "hidden",
  },
  receiptRow: {
    marginTop: 12,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(15,23,42,0.08)",
  },
});

export default memo(FeeBar);