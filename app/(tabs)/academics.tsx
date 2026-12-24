
import {
  AppText,
  Header,
  Icon,
  Screen,
  type IconName,
} from "@/components/ui";
import { FEATURES, type FeatureKey } from "@/constants/features";
import { Colors } from "@/constants/theme";
import { useFeaturePress } from "@/hooks/use-feature-press";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useEffect } from "react";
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

const ACADEMIC_FEATURES: FeatureKey[] = [
  "subjects",
  "attendance",
  "timetable",
  "notes",
  "questionBank",
  "homework",
  "mcq",
  "feedback",
  "leave"
];

const HERO_IMAGE = require("@/assets/images/features/subjects.png");

const FEATURE_IMAGES: Partial<Record<FeatureKey, number>> = {
  subjects: require("@/assets/images/features/subjects.png"),
  attendance: require("@/assets/images/features/attendance.png"),
  notes: require("@/assets/images/features/notes.png"),
  questionBank: require("@/assets/images/features/question-bank.png"),
  homework: require("@/assets/images/features/homework.png"),
  mcq: require("@/assets/images/features/mcq.png"),
  timetable: require("@/assets/images/features/subjects.png"),
  feedback: require("@/assets/images/features/feedback.png"),
  leave: require("@/assets/images/features/leave.png"),
};

const ROW_META: Partial<
  Record<
    FeatureKey,
    {
      subtitle: string;
      colors: [string, string];
      soft: string;
      icon: IconName;
    }
  >
> = {
  subjects: {
    subtitle: "Explore all subjects & syllabus",
    colors: ["#34D399", "#059669"],
    soft: "#E8FBF1",
    icon: "bookshelf",
  },
  attendance: {
    subtitle: "Track daily presence & history",
    colors: ["#38BDF8", "#0284C7"],
    soft: "#E8F4FD",
    icon: "calendar-check-outline",
  },
  timetable: {
    subtitle: "Today's classes & full schedule",
    colors: ["#FBBF24", "#D97706"],
    soft: "#FEF6E1",
    icon: "calendar-clock",
  },
  notes: {
    subtitle: "Study materials & class notes",
    colors: ["#C084FC", "#7E22CE"],
    soft: "#F5ECFE",
    icon: "notebook-outline",
  },
  questionBank: {
    subtitle: "Past papers & practice sets",
    colors: ["#818CF8", "#4338CA"],
    soft: "#EEF0FE",
    icon: "file-document-multiple-outline",
  },
  homework: {
    subtitle: "Assignments & pending tasks",
    colors: ["#FB923C", "#EA580C"],
    soft: "#FFF3E8",
    icon: "clipboard-text-outline",
  },
  mcq: {
    subtitle: "Interactive quizzes & tests",
    colors: ["#F472B6", "#BE185D"],
    soft: "#FDECF4",
    icon: "help-circle-outline",
  },
  feedback: {
    subtitle: "Share thoughts & suggestions",
    colors: ["#10B981", "#059669"],
    soft: "#E8FBF1",
    icon: "message-text-outline",
  },
};

const FALLBACK_META = {
  subtitle: "Open section",
  colors: ["#64748B", "#334155"] as [string, string],
  soft: "#F1F5F9",
  icon: "school-outline" as IconName,
};

const TAB_BAR_CLEARANCE = 96;

// ── HERO ─────────────────────────────────────────────────────────────

const AcademicsHero = memo(function AcademicsHero() {
  const float = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-5, {
          duration: 1700,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(3, {
          duration: 1700,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      true
    );
  }, [float]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: float.value },
      { rotate: `${float.value * 0.35}deg` },
    ],
  }));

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
        <View style={styles.heroTextCol}>
          <View style={styles.heroBadge}>
            <View style={styles.heroBadgeDot} />
            <Text style={styles.heroBadgeText}>ACADEMICS</Text>
          </View>

          <Text style={styles.heroTitle}>
            Your child's{"\n"}learning hub
          </Text>

          <Text style={styles.heroSubtitle}>
            Everything from subjects to homework in one place.
          </Text>
        </View>

        <Animated.View style={[styles.heroArtWrap, floatStyle]}>
          <View style={styles.heroArtHalo} pointerEvents="none" />
          <Image
            source={HERO_IMAGE}
            style={styles.heroArtImg}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>
      </View>
    </View>
  );
});

// ── FEATURE ROW ──────────────────────────────────────────────────────

const FeatureListRow = memo(function FeatureListRow({
  featureKey,
  index,
  onPress,
}: {
  featureKey: FeatureKey;
  index: number;
  onPress: () => void;
}) {
  const feature = FEATURES[featureKey];
  const meta = ROW_META[featureKey] ?? FALLBACK_META;
  const image = FEATURE_IMAGES[featureKey];

  const isImageLeft = index % 2 === 0;

  const float = useSharedValue(0);

  useEffect(() => {
    const delay = (index % 4) * 150;

    float.value = withSequence(
      withTiming(0, { duration: delay }),
      withRepeat(
        withSequence(
          withTiming(-4, {
            duration: 1600,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(2, {
            duration: 1600,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      )
    );
  }, [float, index]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: float.value },
      { rotate: `${float.value * 0.4}deg` },
    ],
  }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={feature.label}
      style={({ pressed }) => [
        styles.rowWrap,
        pressed && {
          transform: [{ scale: 0.985 }],
          opacity: 0.96,
        },
      ]}
    >
      <LinearGradient
        colors={["#FFFFFF", meta.soft]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.rowCard,
          isImageLeft
            ? styles.rowCardImageLeft
            : styles.rowCardImageRight,
        ]}
      >
        <LinearGradient
          colors={meta.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.rowAccentBar,
            isImageLeft ? { left: 0 } : { right: 0 },
          ]}
        />

        {/* TEXT CONTENT */}

        <View style={styles.rowTextCol}>
          <View style={styles.rowTitleLine}>
            <View
              style={[
                styles.rowIconBadge,
                { backgroundColor: meta.soft },
              ]}
            >
              <Icon
                name={meta.icon}
                size={16}
                color={meta.colors[1]}
              />
            </View>

            <Text numberOfLines={1} style={styles.rowTitle}>
              {feature.label}
            </Text>
          </View>

          <Text numberOfLines={2} style={styles.rowSubtitle}>
            {meta.subtitle}
          </Text>

          <View style={styles.rowCtaLine}>
            <Text
              style={[
                styles.rowCtaText,
                { color: meta.colors[1] },
              ]}
            >
              Open
            </Text>

            <Icon
              name="arrow-right"
              size={14}
              color={meta.colors[1]}
            />
          </View>
        </View>
      </LinearGradient>

      {/* FLOATING IMAGE */}

      <Animated.View
        style={[
          styles.rowArtWrap,
          isImageLeft
            ? styles.rowArtLeft
            : styles.rowArtRight,
          floatStyle,
        ]}
        pointerEvents="none"
      >
        <View
          style={[
            styles.rowArtHalo,
            { backgroundColor: meta.soft },
          ]}
        />

        {image ? (
          <Image
            source={image}
            style={styles.rowArtImg}
            contentFit="contain"
            transition={150}
          />
        ) : (
          <View style={styles.rowArtPlaceholder}>
            <Icon
              name={meta.icon}
              size={34}
              color={meta.colors[1]}
            />
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
});

// ── SCREEN ───────────────────────────────────────────────────────────

export default function AcademicsScreen() {
  const onFeaturePress = useFeaturePress();
  const insets = useSafeAreaInsets();

  const bottomSpacing =
    TAB_BAR_CLEARANCE + insets.bottom + 24;

  return (
    <Screen scroll edges={["top"]}>
      <Header title="Academics" showBack={false} />

      <AcademicsHero />

      <View style={styles.sectionHeader}>
        <View style={styles.sectionBar} />

        <AppText variant="h3">
          Academic options
        </AppText>

        <View style={styles.sectionCount}>
          <AppText
            className="text-[11px] font-bold"
            style={{ color: Colors.primary }}
          >
            {ACADEMIC_FEATURES.length} items
          </AppText>
        </View>
      </View>

      <View style={styles.listStack}>
        {ACADEMIC_FEATURES.map((key, index) => (
          <FeatureListRow
            key={key}
            featureKey={key}
            index={index}
            onPress={() => onFeaturePress(key)}
          />
        ))}
      </View>

      <View style={{ height: bottomSpacing }} />
    </Screen>
  );
}

// ── STYLES ───────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // HERO

  heroCard: {
    borderRadius: 26,
    overflow: "hidden",
    marginBottom: 20,
    marginHorizontal: 4,
    paddingVertical: 22,
    paddingHorizontal: 18,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 10,
    backgroundColor: "#0F172A",
  },

  heroInner: {
    flexDirection: "row",
    alignItems: "center",
  },

  heroTextCol: {
    flex: 1,
    paddingRight: 8,
  },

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
    fontSize: 22,
    fontWeight: "800",
    marginTop: 10,
    lineHeight: 27,
  },

  heroSubtitle: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 8,
    lineHeight: 17,
  },

  heroArtWrap: {
    width: 110,
    height: 110,
    alignItems: "center",
    justifyContent: "center",
  },

  heroArtHalo: {
    position: "absolute",
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: "rgba(56,189,248,0.22)",
  },

  heroArtImg: {
    width: 104,
    height: 104,
  },

  // SECTION HEADER

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginHorizontal: 4,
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
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },

  // LIST

  listStack: {
    gap: 18,
    paddingBottom: 8,
    paddingHorizontal: 8,
  },

  // ROW WRAPPER

  rowWrap: {
    paddingHorizontal: 12,
    minHeight: 120,
    justifyContent: "center",
  },

  // CARD

  rowCard: {
    borderRadius: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  // EQUAL IMAGE SPACING ON BOTH SIDES

  rowCardImageLeft: {
    paddingLeft: 112,
    paddingRight: 20,
  },

  rowCardImageRight: {
    paddingLeft: 20,
    paddingRight: 112,
  },

  rowAccentBar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 5,
  },

  // TEXT

  rowTextCol: {
    flex: 1,
    minWidth: 0,
  },

  rowTitleLine: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },

  rowIconBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    flexShrink: 0,
  },

  rowTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },

  rowSubtitle: {
    fontSize: 11.5,
    color: "#64748B",
    fontWeight: "500",
    marginTop: 6,
    lineHeight: 17,
  },

  rowCtaLine: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },

  rowCtaText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // FLOATING ARTWORK

  rowArtWrap: {
    position: "absolute",
    width: 88,
    height: 88,
    alignItems: "center",
    justifyContent: "center",
  },

  rowArtLeft: {
    left: 10,
    top: "50%",
    marginTop: -44,
  },

  rowArtRight: {
    right: 10,
    top: "50%",
    marginTop: -44,
  },

  rowArtHalo: {
    position: "absolute",
    width: 84,
    height: 84,
    borderRadius: 42,
    opacity: 0.7,
  },

  rowArtImg: {
    width: 82,
    height: 82,
  },

  rowArtPlaceholder: {
    width: 74,
    height: 74,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
});
