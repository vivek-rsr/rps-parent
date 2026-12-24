import FeeStructureGrid from "@/components/fees/FeeStructureGrid";
import FeeSummary from "@/components/fees/FeeSummary";
import InstallmentList from "@/components/fees/InstallmentList";
import PayBar from "@/components/fees/PayBar";
import PaymentHistory from "@/components/fees/PaymentHistory";
import {
  Chip,
  EmptyState,
  ErrorState,
  Header,
  Icon,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useApiData } from "@/hooks/use-api-data";
import { useReceiptPreview } from "@/hooks/use-receipt-preview";
import { getFees } from "@/services/FeesService";
import type { FeeOverview, Installment } from "@/types/fees";
import {
  getUnpaid,
  overdueCount,
  summarizeSelection,
  toggleCount,
} from "@/utils/fee-selection";
import { toTitleCase } from "@/utils/format";
import { formatMoney } from "@/utils/money";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useEffect, useState, type ReactNode } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const fetchFees = () => getFees();

const FEE_HERO_IMAGE = require("@/assets/images/features/fees.png");
const TAB_BAR_CLEARANCE = 96;

// ── FLOAT HOOK ───────────────────────────────────────────────────────
function useFloat(amplitude = 5, duration = 1800) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withRepeat(
      withSequence(
        withTiming(-amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
        withTiming(amplitude * 0.6, { duration, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [v, amplitude, duration]);
  return useAnimatedStyle(() => ({
    transform: [{ translateY: v.value }, { rotate: `${v.value * 0.35}deg` }],
  }));
}

// ── ACCORDION ────────────────────────────────────────────────────────
function Accordion({
  title,
  subtitle,
  icon,
  open,
  onToggle,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: "wallet-outline" | "history" | "receipt-text-outline";
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const progress = useSharedValue(open ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(open ? 1 : 0, {
      duration: 260,
      easing: Easing.out(Easing.cubic),
    });
  }, [open, progress]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 180}deg` }],
  }));

  return (
    <View style={styles.accordionCard}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${title}, ${open ? "collapse" : "expand"}`}
        style={styles.accHeader}
      >
        <View style={styles.accHeaderRow}>
          <View style={styles.accIconBox}>
            <Icon name={icon} size={18} color="#0284C7" />
          </View>

          <View style={styles.accTextCol}>
            <Text style={styles.accTitle} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.accSubtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          <Animated.View style={[styles.accChevron, chevronStyle]}>
            <Icon name="chevron-down" size={20} color={Colors.primary} />
          </Animated.View>
        </View>
      </Pressable>

      {open ? (
        <View style={styles.accBody}>
          <View style={styles.accDivider} />
          <View style={styles.accContent}>{children}</View>
        </View>
      ) : null}
    </View>
  );
}

// ── SECTION TITLE ────────────────────────────────────────────────────
function SectionTitle({
  children,
  subtitle,
}: {
  children: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionBar} />
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{children}</Text>
        {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

// ── HERO ─────────────────────────────────────────────────────────────
const FeesHero = memo(function FeesHero({
  name,
  classLine,
  overdue,
  unpaidCount,
}: {
  name: string;
  classLine?: string;
  overdue: number;
  unpaidCount: number;
}) {
  const floatStyle = useFloat(5, 1800);

  return (
    <View style={styles.heroCard}>
      <LinearGradient
        colors={["#1E293B", "#0F172A"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(56,189,248,0.35)", "rgba(56,189,248,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.9, y: 0.8 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.heroInner}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <View style={styles.heroBadge}>
            <View style={styles.heroBadgeDot} />
            <Text style={styles.heroBadgeText}>FEES & PAYMENTS</Text>
          </View>

          <Text style={styles.heroName} numberOfLines={1}>
            {name || "Student"}
          </Text>
          {classLine ? (
            <Text style={styles.heroClass} numberOfLines={1}>
              {classLine}
            </Text>
          ) : null}

          <View style={styles.heroChips}>
            {overdue > 0 ? (
              <View
                style={[
                  styles.heroChip,
                  { backgroundColor: "rgba(251,113,133,0.22)" },
                ]}
              >
                <Text style={[styles.heroChipText, { color: "#FECDD3" }]}>
                  {overdue} overdue
                </Text>
              </View>
            ) : null}
            <View style={styles.heroChip}>
              <Text style={styles.heroChipText}>
                {unpaidCount > 0 ? `${unpaidCount} unpaid` : "All paid"}
              </Text>
            </View>
          </View>
        </View>

        <Animated.View style={[styles.heroArtWrap, floatStyle]}>
          <View style={styles.heroArtHalo} pointerEvents="none" />
          <Image
            source={FEE_HERO_IMAGE}
            style={styles.heroArtImg}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>
      </View>
    </View>
  );
});

// ── SCREEN ───────────────────────────────────────────────────────────
type OpenSection = "structure" | "history" | null;

export default function FeesScreen() {
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { data, loading, refreshing, error, refresh, retry } =
    useApiData<FeeOverview | null>(
      fetchFees,
      "Could not load fee details. Please try again."
    );
  const openReceipt = useReceiptPreview();

  const [selectedCount, setSelectedCount] = useState(0);
  const [openSection, setOpenSection] = useState<OpenSection>(null);

  const toggleSection = (section: OpenSection) =>
    setOpenSection((prev) => (prev === section ? null : section));

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  if (loading) {
    return (
      <Screen edges={["top"]}>
        <Header title="Fees" showBack={false} />
        <Loader message="Loading fee details" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen edges={["top"]}>
        <Header title="Fees" showBack={false} />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  if (!data) {
    return (
      <Screen edges={["top"]}>
        <Header title="Fees" showBack={false} />
        <EmptyState
          fullScreen
          icon="wallet-outline"
          title="No fee details yet"
          message="The school has not added fee details for your child yet. Please check again later."
        />
      </Screen>
    );
  }

  const unpaid = getUnpaid(data.installments);
  const count = Math.min(selectedCount, unpaid.length);
  const selected = unpaid.slice(0, count);
  const summary = summarizeSelection(selected);
  const overdue = overdueCount(unpaid);

  const handleToggle = (item: Installment) => {
    const position = unpaid.findIndex((entry) => entry.index === item.index);
    if (position >= 0) setSelectedCount(toggleCount(count, position));
  };

  const choose = (months: number) =>
    setSelectedCount(count === months ? 0 : months);

  const handlePay = () => toast.show("Online payment is coming soon", "info");

  const childName = toTitleCase(data.student.name);
  const classLine = [data.student.className, data.student.section]
    .filter(Boolean)
    .join(" · ");
  const subtitle = [childName, classLine].filter(Boolean).join(" · ");

  const bottomPadding = TAB_BAR_CLEARANCE + insets.bottom + 24;

  return (
    <Screen edges={["top"]} padded={false}>
      <View style={styles.headerWrap}>
        <Header title="Fees" subtitle={subtitle || undefined} showBack={false} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: bottomPadding,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        <FeesHero
          name={childName}
          classLine={classLine}
          overdue={overdue}
          unpaidCount={unpaid.length}
        />

        <FeeSummary overview={data} />

        {/* FEE STRUCTURE — accordion */}
        {data.structure.length > 0 ? (
          <View style={{ marginTop: 18 }}>
            <Accordion
              title="Fee structure"
              subtitle={`${data.structure.length} ${
                data.structure.length === 1 ? "item" : "items"
              } · Total ${formatMoney(data.totalFee)}`}
              icon="receipt-text-outline"
              open={openSection === "structure"}
              onToggle={() => toggleSection("structure")}
            >
              <FeeStructureGrid
                lines={data.structure}
                total={data.totalFee}
                bare
              />
            </Accordion>
          </View>
        ) : null}

        {/* MONTHLY SCHEDULE */}
        {data.installments.length > 0 ? (
          <View style={styles.section}>
            <SectionTitle
              subtitle={
                unpaid.length > 0
                  ? "Tap months to select — fees are paid in order"
                  : "All months are paid"
              }
            >
              Monthly schedule
            </SectionTitle>

            {unpaid.length > 0 ? (
              <View style={styles.quickRow}>
                {overdue > 0 ? (
                  <Chip
                    label={`Overdue (${overdue})`}
                    selected={count === overdue}
                    onPress={() => choose(overdue)}
                  />
                ) : null}
                <Chip
                  label="Next month"
                  selected={count === 1}
                  onPress={() => choose(1)}
                />
                {unpaid.length > 1 ? (
                  <Chip
                    label={`All (${unpaid.length})`}
                    selected={count === unpaid.length}
                    onPress={() => choose(unpaid.length)}
                  />
                ) : null}
              </View>
            ) : null}

            <InstallmentList
              installments={data.installments}
              selectedIndexes={selected.map((item) => item.index)}
              onToggle={handleToggle}
            />
          </View>
        ) : null}

        {/* PAYMENT HISTORY — accordion */}
        {data.paidOrders.length > 0 ? (
          <View style={{ marginTop: 18 }}>
            <Accordion
              title="Payment history"
              subtitle={`${data.paidOrders.length} ${
                data.paidOrders.length === 1 ? "payment" : "payments"
              }`}
              icon="history"
              open={openSection === "history"}
              onToggle={() => toggleSection("history")}
            >
              <PaymentHistory
                orders={data.paidOrders}
                onReceipt={(order) => openReceipt(data, order)}
                bare
              />
            </Accordion>
          </View>
        ) : null}

        {/* PAY BAR */}
        {count > 0 ? (
          <PayBar
            count={summary.count}
            total={summary.total}
            fine={summary.fine}
            labels={summary.labels}
            onPay={handlePay}
            onClear={() => setSelectedCount(0)}
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}

// ── STYLES ───────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: 16 },

  // HERO
  heroCard: {
    borderRadius: 26,
    overflow: "hidden",
    marginBottom: 18,
    paddingVertical: 20,
    paddingHorizontal: 18,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 10,
    backgroundColor: "#0F172A",
  },
  heroInner: { flexDirection: "row", alignItems: "center" },
  heroBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#38BDF8",
    marginRight: 6,
  },
  heroBadgeText: {
    color: "#BAE6FD",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  heroName: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    marginTop: 10,
  },
  heroClass: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 4,
  },
  heroChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  heroChip: {
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroChipText: {
    color: "#E0F2FE",
    fontSize: 10.5,
    fontWeight: "700",
  },
  heroArtWrap: {
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  heroArtHalo: {
    position: "absolute",
    width: 106,
    height: 106,
    borderRadius: 53,
    backgroundColor: "rgba(56,189,248,0.22)",
  },
  heroArtImg: { width: 92, height: 92 },

  // SECTION
  section: { marginTop: 18 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionBar: {
    width: 4,
    height: 24,
    borderRadius: 2,
    backgroundColor: "#0284C7",
    marginRight: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  sectionSub: { fontSize: 11, fontWeight: "500", color: "#64748B", marginTop: 1 },

  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },

  // ACCORDION
  accordionCard: {
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  accHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  accHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  accIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#E8F4FD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  accTextCol: {
    flex: 1,
    minWidth: 0,
    paddingRight: 10,
  },
  accTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 19,
  },
  accSubtitle: {
    fontSize: 11.5,
    fontWeight: "500",
    color: "#64748B",
    marginTop: 2,
    lineHeight: 15,
  },
  accChevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F0F7FF",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  accBody: {
    paddingBottom: 4,
  },
  accDivider: {
    height: 1,
    backgroundColor: "rgba(15,23,42,0.06)",
    marginHorizontal: 16,
  },
  accContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
  },
});