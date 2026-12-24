import WeekStrip from "@/components/academics/WeekStrip";
import {
  AppText,
  EmptyState,
  ErrorState,
  Header,
  Icon,
  Loader,
  Screen,
  useToast,
  type IconName,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import {
  getSubjectImage,
  TIMETABLE_HEADER_IMAGE,
} from "@/constants/subjectImages";
import { useTimetable } from "@/hooks/use-timetable";
import type { TimetablePeriod } from "@/types/academics";
import {
  addDays,
  formatLongDate,
  parseDateKey,
  startOfWeek,
  toDateKey,
} from "@/utils/calendar";
import { formatTime, toTitleCase } from "@/utils/format";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PALETTE: [string, string][] = [
  ["#38BDF8", "#0284C7"],
  ["#FB923C", "#EA580C"],
  ["#FACC15", "#D97706"],
  ["#C084FC", "#7E22CE"],
  ["#34D399", "#059669"],
  ["#FB7185", "#E11D48"],
  ["#818CF8", "#4338CA"],
];
const FALLBACK_COLORS: [string, string] = ["#64748B", "#334155"];
const TAB_BAR_CLEARANCE = 96;

function teacherOf(period: TimetablePeriod): string {
  const name = period.teacherName || period.emp_name;
  return name ? toTitleCase(name) : "";
}

function useFloat(amplitude = 4, duration = 1600, delay = 0) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withSequence(
      withTiming(0, { duration: delay }),
      withRepeat(
        withSequence(
          withTiming(-amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
          withTiming(amplitude * 0.6, { duration, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      )
    );
  }, [v, amplitude, duration, delay]);

  return useAnimatedStyle(() => ({
    transform: [{ translateY: v.value }, { rotate: `${v.value * 0.3}deg` }],
  }));
}

function DetailLine({
  icon,
  text,
  color = Colors.textMuted,
}: {
  icon: IconName;
  text: string;
  color?: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIconBox}>
        <Icon name={icon} size={14} color={color} />
      </View>
      <AppText variant="caption" tone="muted" className="ml-2 flex-1" numberOfLines={1}>
        {text}
      </AppText>
    </View>
  );
}

const TimetableHero = memo(function TimetableHero({
  dateLabel,
  count,
}: {
  dateLabel: string;
  count: number;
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
        <View style={{ flex: 1, paddingRight: 8 }}>
          <View style={styles.heroBadge}>
            <View style={styles.heroBadgeDot} />
            <Text style={styles.heroBadgeText}>TIMETABLE</Text>
          </View>
          <Text style={styles.heroTitle}>{dateLabel}</Text>
          <Text style={styles.heroSubtitle}>
            {count > 0
              ? `${count} ${count === 1 ? "class" : "classes"} scheduled`
              : "No classes scheduled"}
          </Text>
        </View>

        <Animated.View style={[styles.heroArtWrap, floatStyle]}>
          <View style={styles.heroArtHalo} pointerEvents="none" />
          <Image
            source={TIMETABLE_HEADER_IMAGE}
            style={styles.heroArtImg}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>
      </View>
    </View>
  );
});

const PeriodRow = memo(function PeriodRow({
  period,
  index,
}: {
  period: TimetablePeriod;
  index: number;
}) {
  const colors = PALETTE[index % PALETTE.length] ?? FALLBACK_COLORS;
  const subjectImage = getSubjectImage(period.subjectName);
  const teacher = teacherOf(period);
  const floatStyle = useFloat(3, 1700, (index % 4) * 150);

  return (
    <View style={styles.rowWrap}>
      {/* TIME BADGE */}
      <View style={styles.timeCol}>
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.timeBadge}
        >
          <Text style={styles.timeFrom}>{formatTime(period.timeFrom)}</Text>
          {period.timeTo ? (
            <>
              <View style={styles.timeDivider} />
              <Text style={styles.timeTo}>{formatTime(period.timeTo)}</Text>
            </>
          ) : null}
        </LinearGradient>
        <Text style={styles.periodLabel}>P{index + 1}</Text>
      </View>

      {/* CARD */}
      <LinearGradient
        colors={["#FFFFFF", "#F8FAFC"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.rowCard}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.rowAccentBar}
        />

        <View style={styles.rowContent}>
          <View style={styles.rowTop}>
            <Animated.View style={[styles.subjectArtWrap, floatStyle]}>
              <View style={[styles.subjectArtHalo, { backgroundColor: `${colors[0]}22` }]} />
              <Image
                source={subjectImage}
                style={styles.subjectArtImg}
                contentFit="contain"
                transition={150}
              />
            </Animated.View>

            <View style={{ flex: 1 }}>
              <Text numberOfLines={2} style={styles.rowTitle}>
                {period.subjectName || "Class"}
              </Text>

              {teacher ? (
                <DetailLine icon="account-outline" text={teacher} color={colors[1]} />
              ) : null}

              {period.roomNo ? (
                <DetailLine
                  icon="map-marker-outline"
                  text={`Room ${period.roomNo}`}
                  color={colors[1]}
                />
              ) : null}
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
});

export default function TimetableScreen() {
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const todayKey = toDateKey(new Date());
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const { periods, loading, error, refreshing, refresh, retry } =
    useTimetable(selectedKey);

  const selectedDate = parseDateKey(selectedKey);
  const weekStart = startOfWeek(selectedDate);

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  const count = periods?.length ?? 0;
  const bottomSpacing = TAB_BAR_CLEARANCE + insets.bottom + 24;

  return (
    <Screen scroll refreshing={refreshing} onRefresh={handleRefresh}>
      <Header title="Timetable" subtitle={formatLongDate(selectedKey)} />

      <TimetableHero dateLabel={formatLongDate(selectedKey)} count={count} />

      <WeekStrip
        weekStart={weekStart}
        selectedKey={selectedKey}
        todayKey={todayKey}
        onSelect={setSelectedKey}
        onPrevWeek={() => setSelectedKey(toDateKey(addDays(selectedDate, -7)))}
        onNextWeek={() => setSelectedKey(toDateKey(addDays(selectedDate, 7)))}
      />

      {!loading && !error && periods && periods.length > 0 && (
        <View style={styles.sectionHeader}>
          <View style={styles.sectionBar} />
          <AppText variant="bodyBold">Today's Classes</AppText>
          <View style={styles.sectionCount}>
            <AppText variant="caption" tone="primary" className="font-bold">
              {periods.length} {periods.length === 1 ? "Class" : "Classes"}
            </AppText>
          </View>
        </View>
      )}

      {loading ? (
        <Loader fullScreen={false} message="Loading timetable" />
      ) : error && !periods ? (
        <ErrorState message={error} onRetry={retry} />
      ) : periods && periods.length === 0 ? (
        <EmptyState
          icon="calendar-blank-outline"
          title="No classes"
          message="There are no classes scheduled for this day."
        />
      ) : (
        <View style={styles.listStack}>
          {(periods ?? []).map((period, index) => (
            <PeriodRow
              key={`${period.id ?? index}-${period.timeFrom}`}
              period={period}
              index={index}
            />
          ))}
        </View>
      )}

      <View style={{ height: bottomSpacing }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 26,
    overflow: "hidden",
    marginBottom: 16,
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
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 10,
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 6,
  },
  heroArtWrap: {
    width: 86,
    height: 86,
    alignItems: "center",
    justifyContent: "center",
  },
  heroArtHalo: {
    position: "absolute",
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "rgba(56,189,248,0.22)",
  },
  heroArtImg: { width: 80, height: 80 },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
  },
  sectionBar: {
    width: 4,
    height: 20,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginRight: 8,
  },
  sectionCount: {
    marginLeft: "auto",
    backgroundColor: "#E8F4FD",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  listStack: {
    gap: 16,
    paddingHorizontal: 4,
  },
  rowWrap: {
    flexDirection: "row",
    alignItems: "stretch",
  },

  timeCol: {
    alignItems: "center",
    justifyContent: "center",
    marginRight: -14,
    zIndex: 2,
  },
  timeBadge: {
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 10,
    alignItems: "center",
    minWidth: 74,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  timeFrom: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  timeDivider: {
    height: 1,
    width: 26,
    backgroundColor: "rgba(255,255,255,0.35)",
    marginVertical: 4,
  },
  timeTo: { color: "rgba(255,255,255,0.9)", fontSize: 10.5, fontWeight: "600" },
  periodLabel: {
    marginTop: 6,
    fontSize: 10,
    fontWeight: "700",
    color: "#94A3B8",
  },

  rowCard: {
    flex: 1,
    marginLeft: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 5,
  },
  rowAccentBar: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    width: 5,
  },
  rowContent: {
    paddingVertical: 14,
    paddingLeft: 18,
    paddingRight: 12,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  subjectArtWrap: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  subjectArtHalo: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  subjectArtImg: {
    width: 54,
    height: 54,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 20,
  },
  detailRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
  },
  detailIconBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
});