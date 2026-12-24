import { AppText, Card, Icon, type IconName } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { DashboardAttendance } from "@/types/dashboard";
import { formatTime, formatToday } from "@/utils/format";
import { Image } from "expo-image";
import { memo, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

type Tone = "success" | "danger" | "warning" | "muted";

type Summary = {
  icon: IconName;
  title: string;
  detail?: string;
  tone: Tone;
};

// ── IMAGE PLACEHOLDER ────────────────────────────────────────────────
// Swap this require(...) for your real 3D attendance asset later.
const ATTENDANCE_IMAGE = require("@/assets/images/features/attendance.png");

const BUBBLE: Record<Tone, string> = {
  success: "bg-primary-soft",
  danger: "bg-danger-soft",
  warning: "bg-warning-soft",
  muted: "bg-line",
};

const ICON_COLOR: Record<Tone, string> = {
  success: Colors.primary,
  danger: Colors.danger,
  warning: Colors.warningDark,
  muted: Colors.textMuted,
};

const TITLE_TONE = {
  success: "primary",
  danger: "danger",
  warning: "default",
  muted: "default",
} as const;

const STATUS_LABEL: Record<Tone, string> = {
  success: "ON TRACK",
  danger: "ATTENTION",
  warning: "SCHOOL HOLIDAY",
  muted: "STATUS UPDATE",
};

// ---- UNCHANGED LOGIC ----
function summarize(attendance?: DashboardAttendance | null): Summary {
  switch (attendance?.attendanceStatus) {
    case "present":
      return {
        icon: "check-circle-outline",
        title: "Present",
        detail: attendance.inTime
          ? `Arrived at ${formatTime(attendance.inTime)}`
          : "Your child is present today",
        tone: "success",
      };

    case "absent":
      if (/no .*record/i.test(attendance?.message ?? "")) {
        return {
          icon: "clock-outline",
          title: "No record yet",
          detail: "No attendance has been recorded for today.",
          tone: "muted",
        };
      }
      return {
        icon: "close-circle-outline",
        title: "Absent",
        detail: "Marked absent today",
        tone: "danger",
      };

    case "holiday":
      return {
        icon: "beach",
        title: "Holiday",
        detail: attendance.holidayReason ?? undefined,
        tone: "warning",
      };

    case "no_essl":
      return {
        icon: "clock-alert-outline",
        title: "Not available",
        detail: "Attendance tracking is not set up for your child yet.",
        tone: "muted",
      };

    default:
      return {
        icon: "clock-outline",
        title: "Not marked yet",
        detail: "Attendance will show here once it is recorded.",
        tone: "muted",
      };
  }
}

type Props = {
  attendance?: DashboardAttendance | null;
  onPress?: () => void;
  className?: string;
};

function AttendanceCard({ attendance, onPress, className = "" }: Props) {
  const summary = summarize(attendance);

  // Gentle floating animation on the right-side image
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

  return (
    <Card
      onPress={onPress}
      accessibilityLabel="Open attendance"
      className={className}
    >
      {/* HEADER */}
      <View className="mb-4 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="mr-2 h-8 w-8 items-center justify-center rounded-xl bg-primary-soft">
            <Icon
              name="calendar-check-outline"
              size={17}
              color={Colors.primary}
            />
          </View>

          <AppText variant="bodyBold" className="text-sm">
            Today's attendance
          </AppText>
        </View>

        <AppText variant="caption" tone="muted">
          {formatToday()}
        </AppText>
      </View>

      {/* STATUS ROW: text left, animated image right */}
      <View className="flex-row items-center">
        <View className="flex-1 pr-3">
          {/* Status chip */}
          <View
            className={`self-start rounded-full px-2.5 py-1 ${
              BUBBLE[summary.tone]
            }`}
          >
            <AppText
              className="text-[9px] font-bold tracking-wider"
              style={{ color: ICON_COLOR[summary.tone] }}
            >
              {STATUS_LABEL[summary.tone]}
            </AppText>
          </View>

          <AppText
            variant="h3"
            tone={TITLE_TONE[summary.tone]}
            className="mt-1"
          >
            {summary.title}
          </AppText>

          {summary.detail ? (
            <AppText variant="caption" tone="muted" className="mt-0.5">
              {summary.detail}
            </AppText>
          ) : null}
        </View>

        {/* Animated image on the right */}
        <Animated.View style={[styles.artWrap, floatStyle]}>
          <View style={styles.artHalo} pointerEvents="none" />
          <Image
            source={ATTENDANCE_IMAGE}
            style={styles.artImg}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>
      </View>

      {/* FOOTER */}
      <View className="mt-5 h-px bg-border" />

      <View className="mt-3 flex-row items-center justify-between">
        <AppText variant="caption" tone="muted">
          Attendance overview
        </AppText>

        <View className="flex-row items-center">
          <AppText className="text-xs font-semibold text-primary">
            View details
          </AppText>
          <Icon name="arrow-up-right" size={14} color={Colors.primary} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  artWrap: {
    width: 78,
    height: 78,
    alignItems: "center",
    justifyContent: "center",
  },
  artHalo: {
    position: "absolute",
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "rgba(56,189,248,0.16)",
  },
  artImg: {
    width: 74,
    height: 74,
  },
});

export default memo(AttendanceCard);