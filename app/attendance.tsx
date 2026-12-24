import MonthCalendar from "@/components/academics/MonthCalendar";
import ProgressBar from "@/components/academics/ProgressBar";
import {
  AppModal,
  AppText,
  Button,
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
import { useApiData } from "@/hooks/use-api-data";
import ApiService from "@/services/ApiService";
import type { AttendanceData, AttendanceDay } from "@/types/academics";
import {
  getAttendanceLevel,
  getDayStatus,
  summarizeMonth,
  toNumber,
  type DayStatus,
} from "@/utils/attendance";
import {
  clampMonthIndex,
  formatLongDate,
  monthIndexOf,
  monthLabel,
  toDateKey,
} from "@/utils/calendar";
import { formatTime } from "@/utils/format";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

// ── IMAGE PLACEHOLDERS ───────────────────────────────────────────────
// Replace these require(...) calls when your custom 3D images are ready.
const IMAGES = {
  hero: require("@/assets/images/features/attendance.png"),
  present: require("@/assets/images/features/present.png"),
  absent: require("@/assets/images/features/absent.png"),
  holiday: require("@/assets/images/features/holiday.png"),
  calendar: require("@/assets/images/features/attendance.png"),
};

const fetchAttendance = () =>
  ApiService.getAttendanceData().then((response) => response.data ?? null);

const STATUS_INFO: Record<
  DayStatus,
  { icon: IconName; label: string; bubble: string; color: string }
> = {
  present: {
    icon: "check-circle-outline",
    label: "Present",
    bubble: "bg-primary-soft",
    color: Colors.primary,
  },
  absent: {
    icon: "close-circle-outline",
    label: "Absent",
    bubble: "bg-danger-soft",
    color: Colors.danger,
  },
  holiday: {
    icon: "beach",
    label: "Holiday",
    bubble: "bg-warning-soft",
    color: Colors.warningDark,
  },
  none: {
    icon: "calendar-blank-outline",
    label: "No class",
    bubble: "bg-line",
    color: Colors.textMuted,
  },
};

const LEVEL_TONE = {
  success: "primary",
  warning: "warning",
  danger: "danger",
} as const;

// Shared floating animation hook for 3D assets
function useFloat(amplitude = 4, duration = 1600, delay = 0) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withSequence(
      withTiming(0, { duration: delay }),
      withRepeat(
        withSequence(
          withTiming(-amplitude, {
            duration,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(amplitude * 0.6, {
            duration,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      )
    );
  }, [v, amplitude, duration, delay]);
  return useAnimatedStyle(() => ({
    transform: [{ translateY: v.value }],
  }));
}

// ── STAT CARD ─────────────────────────────────────────────────────────
function Stat({
  label,
  value,
  tone,
  image,
  delay,
}: {
  label: string;
  value: number;
  tone: "primary" | "danger" | "warning";
  image: number;
  delay: number;
}) {
  const floatStyle = useFloat(3, 1700, delay);

  const palette = {
    primary: {
      bar: ["#38BDF8", "#0284C7"] as [string, string],
      color: "#0284C7",
      soft: "#E8F1FF",
    },
    danger: {
      bar: ["#FB7185", "#E11D48"] as [string, string],
      color: "#E11D48",
      soft: "#FEE2E2",
    },
    warning: {
      bar: ["#FBBF24", "#D97706"] as [string, string],
      color: "#D97706",
      soft: "#FEF3C7",
    },
  }[tone];

  return (
    <View style={styles.statCard}>
      <LinearGradient
        colors={palette.bar}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.statTopBar}
      />
      <View style={styles.statBody}>
        <Animated.View style={[styles.statArt, floatStyle]}>
          <View
            style={[styles.statHalo, { backgroundColor: palette.soft }]}
            pointerEvents="none"
          />
          <Image
            source={image}
            style={styles.statImg}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>

        <AppText
          variant="h2"
          style={{ color: palette.color, fontWeight: "800" }}
        >
          {value}
        </AppText>
        <AppText
          variant="caption"
          tone="muted"
          className="mt-0.5 text-center font-medium"
        >
          {label}
        </AppText>
      </View>
    </View>
  );
}

// ── DETAIL ROW ────────────────────────────────────────────────────────
function DetailRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Icon name={icon} size={19} color={Colors.primary} />
      </View>
      <AppText tone="muted" className="ml-3 flex-1 font-medium">
        {label}
      </AppText>
      <AppText variant="bodyBold" className="ml-2">
        {value}
      </AppText>
    </View>
  );
}

// ── DAY DETAIL MODAL ──────────────────────────────────────────────────
function DayDetail({
  dayKey,
  day,
  todayInTime,
  onClose,
}: {
  dayKey: string;
  day?: AttendanceDay;
  todayInTime?: string | null;
  onClose: () => void;
}) {
  const status = getDayStatus(day);
  const info = STATUS_INFO[status];
  const inTime = day?.clockInTime || todayInTime || "";
  const totalClasses = toNumber(day?.total_classes);

  return (
    <View>
      <View className="mb-4 flex-row items-center">
        <View className="mr-2 h-5 w-1 rounded-full bg-primary" />
        <AppText variant="h3">Attendance details</AppText>
      </View>

      <AppText variant="label" tone="muted">
        {formatLongDate(dayKey)}
      </AppText>

      <View style={styles.dayCard}>
        <View
          className={`h-14 w-14 items-center justify-center rounded-2xl ${info.bubble}`}
        >
          <Icon name={info.icon} size={28} color={info.color} />
        </View>

        <View className="ml-4 flex-1">
          <AppText variant="h3">{info.label}</AppText>
          {status === "holiday" && day?.holidayFor ? (
            <AppText variant="caption" tone="muted" className="mt-1">
              {day.holidayFor}
            </AppText>
          ) : null}
        </View>

        <View
          className={`h-2.5 w-2.5 rounded-full ${
            status === "present"
              ? "bg-primary"
              : status === "absent"
              ? "bg-danger"
              : status === "holiday"
              ? "bg-accent"
              : "bg-silver"
          }`}
        />
      </View>

      {status === "present" ? (
        <DetailRow
          icon="login"
          label="Arrived"
          value={inTime ? formatTime(inTime) : "Not recorded"}
        />
      ) : null}

      {totalClasses > 0 ? (
        <DetailRow
          icon="school-outline"
          label="Classes attended"
          value={`${toNumber(day?.class_present)} of ${totalClasses}`}
        />
      ) : null}

      {!day ? (
        <AppText tone="muted" className="mt-4">
          No attendance was recorded for this day.
        </AppText>
      ) : null}

      <Button
        title="Close"
        variant="primary"
        className="mt-6"
        onPress={onClose}
      />
    </View>
  );
}

// ── SCREEN ────────────────────────────────────────────────────────────
export default function AttendanceScreen() {
  const toast = useToast();

  const {
    data,
    loading,
    refreshing,
    error,
    refresh,
    retry,
  } = useApiData<AttendanceData | null>(
    fetchAttendance,
    "Could not load attendance. Please try again."
  );

  const todayKey = toDateKey(new Date());

  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const [selected, setSelected] = useState<{
    key: string;
    day?: AttendanceDay;
  } | null>(null);

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  const heroFloat = useFloat(4);

  if (loading) {
    return (
      <Screen>
        <Header title="Attendance" />
        <Loader message="Loading attendance" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <Header title="Attendance" />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  const days = data?.finalData ?? [];
  const summary = data?.attendanceData;

  const percentage = toNumber(summary?.overall_attendance_percentage);
  const totalClasses = toNumber(summary?.total_classes);
  const totalPresent = toNumber(summary?.total_present);

  const hasSummary = totalClasses > 0;
  const level = getAttendanceLevel(percentage);

  const minIndex = monthIndexOf(data?.dateRange?.from);
  const maxIndex = monthIndexOf(data?.dateRange?.to);

  const viewIndex = clampMonthIndex(
    view.year * 12 + view.month,
    minIndex,
    maxIndex
  );

  const year = Math.floor(viewIndex / 12);
  const month = viewIndex % 12;

  const canGoPrev = minIndex === null || viewIndex > minIndex;
  const canGoNext = maxIndex === null || viewIndex < maxIndex;

  const shiftMonth = (delta: number) => {
    const next = viewIndex + delta;
    setView({ year: Math.floor(next / 12), month: next % 12 });
  };

  const dayMap: Record<string, AttendanceDay> = {};
  for (const day of days) dayMap[day.dateRaw] = day;

  const monthStats = summarizeMonth(days, year, month);

  return (
    <Screen scroll refreshing={refreshing} onRefresh={handleRefresh}>
      <Header
        title="Attendance"
        subtitle={data?.session ? `Session ${data.session}` : undefined}
      />

      {!hasSummary && days.length === 0 ? (
        <EmptyState
          icon="calendar-check-outline"
          title="No attendance yet"
          message="Attendance will appear here once it is recorded for your child."
        />
      ) : (
        <View style={styles.pageStack}>
          {/* ── 1. OVERALL HERO CARD ── */}
          {hasSummary ? (
            <View style={styles.heroCard}>
              <LinearGradient
                colors={["#FFFDF8", "#FFF4E5"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <LinearGradient
                colors={["#38BDF8", "#0284C7"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.heroTopBar}
              />

              <View style={styles.heroInner}>
                {/* Left text block */}
                <View style={styles.heroTextCol}>
                  <AppText
                    className="text-[11px] font-bold uppercase tracking-wider text-slate-500"
                  >
                    Overall attendance
                  </AppText>
                  <AppText
                    variant="h1"
                    tone={LEVEL_TONE[level.tone]}
                    className="mt-1"
                  >
                    {percentage.toFixed(1)}%
                  </AppText>

                  <View className="mt-2 flex-row items-center">
                    <View className="rounded-full bg-accent-soft px-2.5 py-1">
                      <AppText
                        variant="caption"
                        className="font-semibold"
                        style={{ color: Colors.warningDark }}
                      >
                        {level.label}
                      </AppText>
                    </View>
                  </View>
                </View>

                {/* Right 3D image */}
                <Animated.View style={[styles.heroArt, heroFloat]}>
                  <View style={styles.heroHalo} pointerEvents="none" />
                  <Image
                    source={IMAGES.hero}
                    style={styles.heroImg}
                    contentFit="contain"
                    transition={150}
                  />
                </Animated.View>
              </View>

              <View style={styles.heroProgressWrap}>
                <ProgressBar value={percentage} tone={level.tone} />
              </View>

              <AppText variant="caption" tone="muted" className="mt-2.5">
                {totalPresent} present out of {totalClasses} classes
              </AppText>
            </View>
          ) : null}

          {/* ── 2. MONTHLY OVERVIEW (3 STAT CARDS) ── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View className="mr-2 h-5 w-1 rounded-full bg-primary" />
              <AppText variant="h3">Monthly overview</AppText>
            </View>

            <View style={styles.statRow}>
              <Stat
                label="Present"
                value={monthStats.present}
                tone="primary"
                image={IMAGES.present}
                delay={0}
              />
              <Stat
                label="Absent"
                value={monthStats.absent}
                tone="danger"
                image={IMAGES.absent}
                delay={150}
              />
              <Stat
                label="Holidays"
                value={monthStats.holidays}
                tone="warning"
                image={IMAGES.holiday}
                delay={300}
              />
            </View>
          </View>

          {/* ── 3. CALENDAR CARD ── */}
          <View style={styles.calendarCard}>
            <LinearGradient
              colors={["#FFFDF8", "#FFF8EC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.calendarHeader}>
              <Pressable
                onPress={() => shiftMonth(-1)}
                disabled={!canGoPrev}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                style={[
                  styles.monthNavBtn,
                  !canGoPrev && { opacity: 0.3 },
                ]}
              >
                <Icon name="chevron-left" size={22} color={Colors.text} />
              </Pressable>

              <View style={styles.calendarTitleWrap}>
                <Animated.View style={[styles.calendarArt, heroFloat]}>
                  <Image
                    source={IMAGES.calendar}
                    style={styles.calendarImg}
                    contentFit="contain"
                    transition={150}
                  />
                </Animated.View>
                <View>
                  <AppText variant="bodyBold">
                    {monthLabel(year, month)}
                  </AppText>
                  <View className="mt-1 h-1 w-8 rounded-full bg-accent" />
                </View>
              </View>

              <Pressable
                onPress={() => shiftMonth(1)}
                disabled={!canGoNext}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Next month"
                style={[
                  styles.monthNavBtn,
                  !canGoNext && { opacity: 0.3 },
                ]}
              >
                <Icon name="chevron-right" size={22} color={Colors.text} />
              </Pressable>
            </View>

            <MonthCalendar
              year={year}
              month={month}
              days={dayMap}
              todayKey={todayKey}
              onSelectDay={(key, day) => setSelected({ key, day })}
            />
          </View>
        </View>
      )}

      {/* DAY DETAILS MODAL */}
      <AppModal
        visible={selected !== null}
        onClose={() => setSelected(null)}
      >
        {selected ? (
          <DayDetail
            dayKey={selected.key}
            day={selected.day}
            todayInTime={
              selected.key === todayKey ? data?.todayClockIn : null
            }
            onClose={() => setSelected(null)}
          />
        ) : null}
      </AppModal>
    </Screen>
  );
}

const RADIUS = 24;

const styles = StyleSheet.create({
  pageStack: {
    gap: 16,
  },

  // HERO
  heroCard: {
    borderRadius: RADIUS,
    backgroundColor: "#FFFDF8",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
    overflow: "hidden",
    padding: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 6,
  },
  heroTopBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 5,
  },
  heroInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  heroArt: {
    width: 74,
    height: 74,
    alignItems: "center",
    justifyContent: "center",
  },
  heroHalo: {
    position: "absolute",
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "rgba(56,189,248,0.16)",
  },
  heroImg: {
    width: 70,
    height: 70,
  },
  heroProgressWrap: {
    marginTop: 14,
  },

  // SECTION
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  // STAT CARDS
  statRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  statTopBar: {
    height: 4,
    width: "100%",
  },
  statBody: {
    alignItems: "center",
    paddingHorizontal: 6,
    paddingTop: 10,
    paddingBottom: 12,
  },
  statArt: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statHalo: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  statImg: {
    width: 40,
    height: 40,
  },

  // CALENDAR
  calendarCard: {
    borderRadius: RADIUS,
    backgroundColor: "#FFFDF8",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
    padding: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 6,
  },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  monthNavBtn: {
    height: 40,
    width: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
  },
  calendarTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  calendarArt: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarImg: {
    width: 28,
    height: 28,
  },

  // DAY DETAIL
  dayCard: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
    backgroundColor: "#F8FAFC",
    padding: 16,
  },
  detailRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    padding: 12,
  },
  detailIcon: {
    height: 40,
    width: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
});