
import {
  EmptyState,
  ErrorState,
  Header,
  Icon,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { getSubjectImage } from "@/constants/subjectImages";
import { useApiData } from "@/hooks/use-api-data";
import ApiService from "@/services/ApiService";
import type { Subject } from "@/types/academics";
import { toTitleCase } from "@/utils/format";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const fetchSubjects = () =>
  ApiService.getSubjects().then(
    (response) => response.data?.subjects ?? []
  );

const HERO_IMAGE = require("@/assets/images/features/subjects.png");
const TAB_BAR_CLEARANCE = 96;

// ── SUBJECT META ─────────────────────────────────────────────────────

type SubjectMeta = {
  colors: [string, string];
  soft: string;
};

function getSubjectMeta(subjectName?: string): SubjectMeta {
  const s = (subjectName || "").toLowerCase();

  if (s.includes("hindi"))
    return { colors: ["#FB923C", "#EA580C"], soft: "#FFF0E3" };

  if (s.includes("english"))
    return { colors: ["#38BDF8", "#0284C7"], soft: "#E8F0FF" };

  if (
    s.includes("science") ||
    s.includes("chemistry") ||
    s.includes("physics")
  )
    return { colors: ["#34D399", "#059669"], soft: "#E5F7EF" };

  if (s.includes("math"))
    return { colors: ["#C084FC", "#7E22CE"], soft: "#F0E9FF" };

  if (s.includes("computer") || s.includes("ict"))
    return { colors: ["#38BDF8", "#0369A1"], soft: "#E7F2FA" };

  if (s.includes("biology"))
    return { colors: ["#2DD4BF", "#0F766E"], soft: "#E5F5F0" };

  if (s.includes("geography"))
    return { colors: ["#FBBF24", "#D97706"], soft: "#FFF5DF" };

  if (s.includes("history"))
    return { colors: ["#FB7185", "#E11D48"], soft: "#FCE8EC" };

  if (s.includes("art") || s.includes("drawing"))
    return { colors: ["#F472B6", "#BE185D"], soft: "#FCEBFA" };

  if (s.includes("physical") || s.includes("sports"))
    return { colors: ["#FB923C", "#D97706"], soft: "#FFF0E3" };

  if (s.includes("sanskrit"))
    return { colors: ["#818CF8", "#4338CA"], soft: "#EEF0FE" };

  if (s.includes("music"))
    return { colors: ["#F472B6", "#9D174D"], soft: "#FCE7F3" };

  if (s.includes("dance"))
    return { colors: ["#A78BFA", "#6D28D9"], soft: "#F3E8FF" };

  return { colors: ["#64748B", "#334155"], soft: "#F1F5F9" };
}

// ── FLOAT ANIMATION ──────────────────────────────────────────────────

function useFloat(amplitude = 4, duration = 1700, delay = 0) {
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
    transform: [
      { translateY: v.value },
      { rotate: `${v.value * 0.35}deg` },
    ],
  }));
}

// ── HERO ─────────────────────────────────────────────────────────────

const SubjectsHero = memo(function SubjectsHero({
  count,
}: {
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
            <Text style={styles.heroBadgeText}>SUBJECTS</Text>
          </View>

          <Text style={styles.heroTitle}>
            All{"\n"}subjects
          </Text>

          <Text style={styles.heroSubtitle}>
            {count > 0
              ? `${count} ${count === 1 ? "subject" : "subjects"} in this session`
              : "Subjects will appear here"}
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

// ── SUBJECT ROW ──────────────────────────────────────────────────────

const SubjectRow = memo(function SubjectRow({
  subject,
  index,
}: {
  subject: Subject;
  index: number;
}) {
  const meta = getSubjectMeta(subject.subject_name);
  const image = getSubjectImage(subject.subject_name);
  const imageLeft = index % 2 === 0;

  const floatStyle = useFloat(3, 1700, (index % 4) * 150);

  const artBlock = (
    <Animated.View style={[styles.artWrap, floatStyle]}>
      <View
        style={[
          styles.artHalo,
          { backgroundColor: meta.soft },
        ]}
      />

      <Image
        source={image}
        style={styles.artImg}
        contentFit="contain"
        transition={150}
      />
    </Animated.View>
  );

  const textBlock = (
    <View style={styles.textCol}>
      <Text numberOfLines={2} style={styles.title}>
        {subject.subject_name}
      </Text>

      {subject.emp_name ? (
        <View style={styles.teacherRow}>
          <View style={styles.teacherIconBox}>
            <Icon
              name="account-outline"
              size={13}
              color={meta.colors[1]}
            />
          </View>

          <Text numberOfLines={1} style={styles.teacherText}>
            {toTitleCase(subject.emp_name)}
          </Text>
        </View>
      ) : null}

      {subject.subject_type ? (
        <View
          style={[
            styles.typeBadge,
            { backgroundColor: `${meta.colors[0]}22` },
          ]}
        >
          <Text style={[styles.typeText, { color: meta.colors[1] }]}>
            {subject.subject_type}
          </Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <LinearGradient
      colors={["#FFFFFF", meta.soft]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <LinearGradient
        colors={meta.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.accentBar,
          imageLeft ? { left: 0 } : { right: 0 },
        ]}
      />

      <View style={styles.row}>
        {imageLeft ? (
          <>
            {artBlock}
            {textBlock}
          </>
        ) : (
          <>
            {textBlock}
            {artBlock}
          </>
        )}
      </View>
    </LinearGradient>
  );
});

// ── SCREEN ───────────────────────────────────────────────────────────

export default function SubjectsScreen() {
  const toast = useToast();
  const insets = useSafeAreaInsets();

  const {
    data,
    loading,
    refreshing,
    error,
    refresh,
    retry,
  } = useApiData<Subject[]>(
    fetchSubjects,
    "Could not load subjects. Please try again."
  );

  const handleRefresh = async () => {
    const message = await refresh();

    if (message) toast.show(message, "error");
  };

  if (loading) {
    return (
      <Screen>
        <Header title="Subjects" />
        <Loader message="Loading subjects" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <Header title="Subjects" />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  const subjects = data ?? [];
  const bottomSpacing = TAB_BAR_CLEARANCE + insets.bottom + 24;

  return (
    <Screen
      scroll
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      <Header title="Subjects" />

      <SubjectsHero count={subjects.length} />

      {subjects.length === 0 ? (
        <EmptyState
          icon="book-open-variant"
          title="No subjects yet"
          message="Your child's subjects will appear here once the school adds them."
        />
      ) : (
        <>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionBar} />

            <View>
              <Text style={styles.sectionTitle}>Subject list</Text>

              <Text style={styles.sectionSub}>
                {subjects.length}{" "}
                {subjects.length === 1 ? "subject" : "subjects"}
              </Text>
            </View>
          </View>

          <View style={styles.listStack}>
            {subjects.map((subject, index) => (
              <SubjectRow
                key={String(subject.id)}
                subject={subject}
                index={index}
              />
            ))}
          </View>
        </>
      )}

      <View style={{ height: bottomSpacing }} />
    </Screen>
  );
}

// ── STYLES ───────────────────────────────────────────────────────────

const RADIUS = 22;

const styles = StyleSheet.create({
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

  heroInner: {
    flexDirection: "row",
    alignItems: "center",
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

  heroArtImg: {
    width: 92,
    height: 92,
  },

  // SECTION

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginHorizontal: 4,
  },

  sectionBar: {
    width: 4,
    height: 26,
    borderRadius: 2,
    backgroundColor: "#0284C7",
    marginRight: 10,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },

  sectionSub: {
    fontSize: 11,
    fontWeight: "500",
    color: "#64748B",
    marginTop: 1,
  },

  // LIST

  listStack: {
    gap: 14,
    paddingHorizontal: 4,
    paddingBottom: 8,
  },

  card: {
    borderRadius: RADIUS,
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 5,
  },

  accentBar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 5,
  },

  // ROW: CONSISTENT SPACING FOR BOTH ROWS

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },

  // IMAGE

  artWrap: {
    width: 76,
    height: 76,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  artHalo: {
    position: "absolute",
    width: 72,
    height: 72,
    borderRadius: 36,
    opacity: 0.7,
  },

  artImg: {
    width: 70,
    height: 70,
  },

  // TEXT

  textCol: {
    width: "55%",
    flexGrow: 0,
    flexShrink: 1,
    minWidth: 0,
  },

  title: {
    fontSize: 15.5,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 20,
  },

  teacherRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    minWidth: 0,
  },

  teacherIconBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
    flexShrink: 0,
  },

  teacherText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#64748B",
    flex: 1,
    minWidth: 0,
  },

  typeBadge: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },

  typeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
