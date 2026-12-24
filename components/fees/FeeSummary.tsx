import ProgressBar from "@/components/academics/ProgressBar";
import FeePill from "@/components/fees/FeePill";
import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { FeeOverview } from "@/types/fees";
import { formatDate } from "@/utils/format";
import { formatMoney } from "@/utils/money";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";

// ── MINI STAT ────────────────────────────────────────────────────────
function MiniStat({
  label,
  value,
  tone = "default",
  accent,
}: {
  label: string;
  value: string;
  tone?: "default" | "primary" | "danger";
  accent: [string, string];
}) {
  const valueColor =
    tone === "primary"
      ? "#0284C7"
      : tone === "danger"
      ? "#E11D48"
      : "#0F172A";

  return (
    <View style={styles.miniCard}>
      <LinearGradient
        colors={accent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.miniAccent}
      />
      <View style={styles.miniBody}>
        <AppText variant="caption" tone="muted" numberOfLines={1}>
          {label}
        </AppText>
        <AppText
          variant="bodyBold"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.miniValue, { color: valueColor }]}
        >
          {value}
        </AppText>
      </View>
    </View>
  );
}

// ── SUMMARY ──────────────────────────────────────────────────────────
export default function FeeSummary({ overview }: { overview: FeeOverview }) {
  const { balance, totalFee, totalPaid, totalFine, nextDue, installments } =
    overview;
  const percentPaid =
    totalFee > 0 ? Math.min((totalPaid / totalFee) * 100, 100) : 0;
  const cleared = balance === 0 && installments.length > 0;

  const overdueCount = installments.filter(
    (item) => item.status === "Overdue"
  ).length;

  const isOverdue = nextDue?.status === "Overdue";

  return (
    <View>
      {/* ── BALANCE HERO CARD ── */}
      <View style={styles.balanceCard}>
        <LinearGradient
          colors={
            cleared
              ? ["#F0FDF4", "#DCFCE7"]
              : isOverdue
              ? ["#FFF5F5", "#FEE2E2"]
              : ["#F5F9FF", "#E0F0FE"]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* top accent */}
        <LinearGradient
          colors={
            cleared
              ? ["#34D399", "#059669"]
              : isOverdue
              ? ["#FB7185", "#E11D48"]
              : ["#38BDF8", "#0284C7"]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.balanceAccent}
        />

        <View style={styles.balanceBody}>
          <View style={styles.balanceRow}>
            <AppText
              variant="label"
              tone="muted"
              style={{ textTransform: "uppercase", letterSpacing: 0.8 }}
            >
              {cleared ? "All fees paid" : "Balance due"}
            </AppText>
            {overdueCount > 0 ? (
              <View style={styles.overdueChip}>
                <View style={styles.overdueDot} />
                <AppText style={styles.overdueText}>
                  {overdueCount}{" "}
                  {overdueCount === 1 ? "overdue" : "overdue"}
                </AppText>
              </View>
            ) : null}
          </View>

          <AppText
            variant="h1"
            style={[
              styles.balanceAmount,
              {
                color: cleared
                  ? "#059669"
                  : isOverdue
                  ? "#E11D48"
                  : "#0F172A",
              },
            ]}
          >
            {formatMoney(balance)}
          </AppText>

          <ProgressBar value={percentPaid} tone="success" />
        </View>
      </View>

      {/* ── MINI STATS ── */}
      <View style={styles.statsRow}>
        <MiniStat
          label="Total fee"
          value={formatMoney(totalFee)}
          accent={["#38BDF8", "#0284C7"]}
        />
        <MiniStat
          label="Paid"
          value={formatMoney(totalPaid)}
          tone="primary"
          accent={["#34D399", "#059669"]}
        />
        <MiniStat
          label="Late fine"
          value={formatMoney(totalFine)}
          tone={totalFine > 0 ? "danger" : "default"}
          accent={
            totalFine > 0 ? ["#FB7185", "#E11D48"] : ["#94A3B8", "#64748B"]
          }
        />
      </View>

      {/* ── NEXT PAYMENT ── */}
      {nextDue ? (
        <View style={styles.nextCard}>
          <LinearGradient
            colors={["#FFFFFF", "#F6F9FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.nextHeader}>
            <AppText
              variant="label"
              tone="muted"
              style={{ textTransform: "uppercase", letterSpacing: 0.8 }}
            >
              Next payment
            </AppText>
            <FeePill status={nextDue.status} />
          </View>

          <AppText variant="h2" style={styles.nextAmount}>
            {formatMoney(nextDue.payable)}
          </AppText>

          <AppText variant="caption" tone="muted" style={styles.nextMeta}>
            {nextDue.label}
            {nextDue.dueDate ? ` · due ${formatDate(nextDue.dueDate)}` : ""}
          </AppText>

          {nextDue.fineOwed > 0 ? (
            <View style={styles.fineRow}>
              <Icon
                name="alert-circle-outline"
                size={16}
                color={Colors.danger}
              />
              <AppText variant="caption" tone="danger" style={{ marginLeft: 6 }}>
                Includes {formatMoney(nextDue.fineOwed)} late fine
              </AppText>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

// ── STYLES ───────────────────────────────────────────────────────────
const RADIUS = 22;

const styles = StyleSheet.create({
  // BALANCE HERO
  balanceCard: {
    borderRadius: RADIUS,
    overflow: "hidden",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  balanceAccent: {
    height: 5,
    width: "100%",
  },
  balanceBody: {
    padding: 16,
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  overdueChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239,68,68,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  overdueDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#E11D48",
    marginRight: 5,
  },
  overdueText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: "#B02A2A",
  },
  balanceAmount: {
    fontSize: 30,
    fontWeight: "800",
    marginTop: 6,
    letterSpacing: -0.5,
  },

  // MINI STATS
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  miniCard: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  miniAccent: {
    height: 4,
    width: "100%",
  },
  miniBody: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  miniValue: {
    fontSize: 13.5,
    fontWeight: "800",
    marginTop: 3,
  },

  // NEXT PAYMENT
  nextCard: {
    borderRadius: RADIUS,
    overflow: "hidden",
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 5,
  },
  nextHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  nextAmount: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },
  nextMeta: {
    marginTop: 3,
  },
  fineRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
});