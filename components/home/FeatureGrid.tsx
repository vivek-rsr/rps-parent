import { FEATURES, type FeatureKey } from "@/constants/features";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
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

type Props = {
  keys: FeatureKey[];
  onPress: (key: FeatureKey) => void;
  subtitles?: Partial<Record<FeatureKey, string>>;
  /** Show the "View All" card as the 4th tile and limit to 3 features.
   *  Defaults to true (Home screen behavior). Set false to show every key. */
  showViewAll?: boolean;
};

// ── IMAGE PLACEHOLDERS ────────────────────────────────────────────────
const IMAGES: Partial<Record<FeatureKey, number>> = {
  attendance: require("@/assets/images/features/attendance.png"),
  homework: require("@/assets/images/features/homework.png"),
  mcq: require("@/assets/images/features/mcq.png"),
  notes: require("@/assets/images/features/notes.png"),
  questionBank: require("@/assets/images/features/question-bank.png"),
  subjects: require("@/assets/images/features/subjects.png"),
  complaints: require("@/assets/images/features/feedback.png"),
  timetable: require("@/assets/images/features/timetable.png"),
};

const VIEW_ALL_IMAGE = require("@/assets/images/features/go.png");

const VISUALS: Partial<
  Record<FeatureKey, { colors: [string, string]; subtitle?: string; emoji?: string }>
> = {
  attendance: { colors: ["#38BDF8", "#0284C7"], subtitle: "Tracks daily attendance", emoji: "📅" },
  homework: { colors: ["#FB923C", "#EA580C"], subtitle: "Your homework", emoji: "📝" },
  mcq: { colors: ["#FACC15", "#D97706"], subtitle: "Practice & quizzes", emoji: "🧠" },
  notes: { colors: ["#C084FC", "#7E22CE"], subtitle: "Study materials", emoji: "📚" },
  questionBank: { colors: ["#818CF8", "#4338CA"], subtitle: "Question papers", emoji: "📑" },
  subjects: { colors: ["#34D399", "#059669"], subtitle: "All subjects", emoji: "🔬" },
  fees: { colors: ["#10B981", "#047857"], subtitle: "Term fees due soon", emoji: "💰" },
  events: { colors: ["#FB7185", "#E11D48"], subtitle: "Sports Day on Friday", emoji: "🎉" },
  complaints: { colors: ["#F472B6", "#BE185D"], subtitle: "Raise a request", emoji: "📢" },
  gatePass: { colors: ["#FBBF24", "#D97706"], subtitle: "Live tracking active", emoji: "🚌" },
  timetable: { colors: ["#F97316", "#C2410C"], subtitle: "Your schedule", emoji: "⏰" },
};

const FALLBACK: [string, string][] = [
  ["#38BDF8", "#0284C7"],
  ["#FB923C", "#EA580C"],
  ["#FACC15", "#D97706"],
  ["#C084FC", "#7E22CE"],
  ["#34D399", "#059669"],
  ["#FB7185", "#E11D48"],
];
const FALLBACK_EMOJIS = ["✨", "🚀", "📘", "🎯", "🌟", "⚡"];

const CARD_HEIGHT = 168;

const FeatureTile = memo(function FeatureTile({
  featureKey,
  index,
  subtitle,
  onPress,
}: {
  featureKey: FeatureKey;
  index: number;
  subtitle?: string;
  onPress: () => void;
}) {
  const feature = FEATURES[featureKey];
  const visual = VISUALS[featureKey];
  const colors = visual?.colors ?? FALLBACK[index % FALLBACK.length];
  const finalSubtitle = subtitle ?? visual?.subtitle ?? "";
  const emoji = visual?.emoji ?? FALLBACK_EMOJIS[index % FALLBACK_EMOJIS.length];
  const image = IMAGES[featureKey];

  const float = useSharedValue(0);

  useEffect(() => {
    const delay = (index % 4) * 180;
    float.value = withSequence(
      withTiming(0, { duration: delay }),
      withRepeat(
        withSequence(
          withTiming(-5, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(3, { duration: 1600, easing: Easing.inOut(Easing.sin) })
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
        styles.tileOuter,
        { shadowColor: colors[1] },
        pressed && styles.tilePressed,
      ]}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tileInner}
      >
        <LinearGradient
          colors={["rgba(255,255,255,0.32)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.75, y: 0.85 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.halo} pointerEvents="none" />

        <Animated.View style={[styles.artWrap, floatStyle]}>
          {image ? (
            <Image
              source={image}
              style={styles.artImage}
              contentFit="contain"
              transition={150}
            />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.emoji}>{emoji}</Text>
            </View>
          )}
        </Animated.View>

        <View style={styles.textWrap}>
          <Text numberOfLines={1} style={styles.title}>
            {feature.label}
          </Text>
          {finalSubtitle ? (
            <Text numberOfLines={1} style={styles.subtitle}>
              {finalSubtitle}
            </Text>
          ) : null}
        </View>
      </LinearGradient>
    </Pressable>
  );
});

function ViewAllTile({ onPress }: { onPress: () => void }) {
  const float = useSharedValue(0);

  useEffect(() => {
    const delay = 180 * 3;
    float.value = withSequence(
      withTiming(0, { duration: delay }),
      withRepeat(
        withSequence(
          withTiming(-5, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(3, { duration: 1600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      )
    );
  }, [float]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: float.value },
      { rotate: `${float.value * 0.4}deg` },
    ],
  }));

  const colors: [string, string] = ["#64748B", "#334155"];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="View all features"
      style={({ pressed }) => [
        styles.tileOuter,
        { shadowColor: colors[1] },
        pressed && styles.tilePressed,
      ]}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tileInner}
      >
        <LinearGradient
          colors={["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.75, y: 0.85 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.halo} pointerEvents="none" />

        <Animated.View style={[styles.artWrap, floatStyle]}>
          <Image
            source={VIEW_ALL_IMAGE}
            style={styles.artImage}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>

        <View style={styles.textWrap}>
          <Text numberOfLines={1} style={styles.title}>
            View All
          </Text>
          <Text numberOfLines={1} style={styles.subtitle}>
            Explore academics
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

function FeatureGrid({
  keys,
  onPress,
  subtitles,
  showViewAll = true,
}: Props) {
  const router = useRouter();

  const visibleKeys = showViewAll ? keys.slice(0, 3) : keys;

  return (
    <View style={styles.grid}>
      {visibleKeys.map((key, index) => (
        <View key={key} style={styles.cell}>
          <FeatureTile
            featureKey={key}
            index={index}
            subtitle={subtitles?.[key]}
            onPress={() => onPress(key)}
          />
        </View>
      ))}

      {showViewAll ? (
        <View style={styles.cell}>
          <ViewAllTile onPress={() => router.push("/academics")} />
        </View>
      ) : null}
    </View>
  );
}

const RADIUS = 24;

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },
  cell: {
    width: "50%",
    paddingHorizontal: 6,
    paddingBottom: 12,
  },
  tileOuter: {
    width: "100%",
    height: CARD_HEIGHT,
    borderRadius: RADIUS,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
    backgroundColor: "#fff",
  },
  tilePressed: {
    transform: [{ scale: 0.97 }],
  },
  tileInner: {
    flex: 1,
    borderRadius: RADIUS,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingTop: 14,
    paddingBottom: 14,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.4)",
  },
  halo: {
    position: "absolute",
    top: 10,
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  artWrap: {
    height: 76,
    width: 76,
    alignItems: "center",
    justifyContent: "center",
  },
  artImage: {
    width: 76,
    height: 76,
  },
  placeholder: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.45)",
  },
  emoji: {
    fontSize: 40,
  },
  textWrap: {
    alignItems: "center",
    width: "100%",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 0.1,
  },
  subtitle: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 11,
    fontWeight: "500",
    textAlign: "center",
    marginTop: 3,
  },
});

export default memo(FeatureGrid);