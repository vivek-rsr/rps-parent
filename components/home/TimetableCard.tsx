import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { TimetableEntry } from "@/types/dashboard";
import { formatTime } from "@/utils/format";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useEffect } from "react";
import {
  Pressable,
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
import {
  getSubjectImage,
  TIMETABLE_HEADER_IMAGE,
} from "@/constants/subjectImages";

const MAX_ROWS = 5;

// ── IMAGE MAP ─────────────────────────────────────────────────────────
// Replace these `require(...)` paths when your real 3D subject assets are ready.
// Everything currently points to the placeholder image you provided.


function pickSubjectImage(subjectName?: string | null): number {
  if (!subjectName) return IMAGES.fallback;
  const key = subjectName.trim().toLowerCase();

  if (IMAGES.subject[key]) return IMAGES.subject[key];

  // Fuzzy match (handles e.g. "Political Science (Civics)", "Maths", "Eng")
  for (const k of Object.keys(IMAGES.subject)) {
    if (key.includes(k)) return IMAGES.subject[k];
  }
  if (key.includes("math")) return IMAGES.subject.mathematics;
  if (key.includes("eng")) return IMAGES.subject.english;
  if (key.includes("sci")) return IMAGES.subject.science;
  if (key.includes("pol")) return IMAGES.subject.politicalScience;
  if (key.includes("phys")) return IMAGES.subject.physics;
  if (key.includes("chem")) return IMAGES.subject.chemistry;
  if (key.includes("bio")) return IMAGES.subject.biology;
  if (key.includes("hist")) return IMAGES.subject.history;
  if (key.includes("geo")) return IMAGES.subject.geography;
  if (key.includes("san")) return IMAGES.subject.sanskrit;
  if (key.includes("hin")) return IMAGES.subject.hindi;
  if (key.includes("dan")) return IMAGES.subject.dance;
  if (key.includes("mus")) return IMAGES.subject.music;
  if (key.includes("art") || key.includes("draw")) return IMAGES.subject.art;
  if (key.includes("pe") || key.includes("sport") || key.includes("physic"))
    return IMAGES.subject.physicalEducation;

  return IMAGES.fallback;
}

type Props = {
  entries: TimetableEntry[];
  onPress?: () => void;
  className?: string;
};

type ClassStatus = "done" | "ongoing" | "next" | "upcoming";

const STATUS_META: Record<
  ClassStatus,
  { label: string; color: string; dot?: boolean }
> = {
  done:     { label: "Done",      color: "#16A34A" },
  ongoing:  { label: "Ongoing",   color: "#D97706", dot: true },
  next:     { label: "Next",      color: "#2563EB" },
  upcoming: { label: "Upcoming",  color: "#64748B" },
};

function getStatus(index: number): ClassStatus {
  if (index === 0) return "done";
  if (index === 1) return "ongoing";
  if (index === 2) return "next";
  return "upcoming";
}

function TimetableCard({ entries, onPress, className = "" }: Props) {
  const visible = entries.slice(0, MAX_ROWS);
  const hidden = entries.length - visible.length;

  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-3, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(2, { duration: 1600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [float]);
  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }],
  }));

  const nextEntry =
    visible.find((_, i) => getStatus(i) === "ongoing") ??
    visible.find((_, i) => getStatus(i) === "next");
  const nextLabel = nextEntry
    ? `Next up: ${nextEntry.subjectName}${
        nextEntry.timeFrom ? ` at ${formatTime(nextEntry.timeFrom)}` : ""
      }`
    : "No upcoming classes";

  return (
    <View style={styles.card} className={className}>
      <LinearGradient
        colors={["#FFFDF8", "#FFF8EC"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.inner}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Animated.View style={[styles.headerArt, floatStyle]}>
              <Image
                source={TIMETABLE_HEADER_IMAGE}
                style={styles.headerArtImg}
                contentFit="contain"
                transition={150}
              />
            </Animated.View>

            <View style={{ marginLeft: 10 }}>
              <Text style={styles.headerTitle}>Today's Timetable</Text>
              <Text style={styles.headerSubtitle}>
                {visible.length > 0
                  ? `${visible.length} ${visible.length === 1 ? "Class" : "Classes"}`
                  : "No classes today"}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onPress}
            style={({ pressed }) => [
              styles.viewWeekBtn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={styles.viewWeekText}>View Full Week</Text>
            <Icon name="arrow-right" size={14} color="#334155" />
          </Pressable>
        </View>

        {/* EMPTY STATE */}
        {entries.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Icon
                name="calendar-blank-outline"
                size={28}
                color={Colors.silver}
              />
            </View>
            <Text style={styles.emptyTitle}>No classes today</Text>
            <Text style={styles.emptySub}>
              There are no scheduled classes for today.
            </Text>
          </View>
        ) : (
          /* HORIZONTAL SCROLLABLE CLASS CARDS */
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled
            scrollEnabled
            directionalLockEnabled
            decelerationRate="fast"
            contentContainerStyle={styles.rowContent}
            style={styles.rowScroll}
          >
            {visible.map((entry, index) => {
              const status = getStatus(index);
              const meta = STATUS_META[status];
              const subjectImage = getSubjectImage(entry.subjectName);

              return (
                <View key={`${entry.timeFrom}-${index}`} style={styles.classCard}>
                  <View style={styles.classArtWrap}>
                    <Image
                      source={subjectImage}
                      style={styles.classArtImg}
                      contentFit="contain"
                      transition={150}
                    />
                  </View>

                  <Text style={styles.classTime}>
                    {formatTime(entry.timeFrom)}
                  </Text>
                  <Text style={styles.classSubject} numberOfLines={1}>
                    {entry.subjectName}
                  </Text>

                  {(entry.roomName || entry.teacherName) ? (
                    <View style={styles.metaPill}>
                      <Text style={styles.metaText} numberOfLines={1}>
                        {[entry.roomName, entry.teacherName]
                          .filter(Boolean)
                          .join(" • ")}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.statusRow}>
                    {meta.dot ? (
                      <View
                        style={[
                          styles.statusDot,
                          { backgroundColor: meta.color },
                        ]}
                      />
                    ) : status === "done" ? (
                      <Icon
                        name="check-circle"
                        size={12}
                        color={meta.color}
                      />
                    ) : null}
                    <Text style={[styles.statusText, { color: meta.color }]}>
                      {meta.label}
                    </Text>
                  </View>
                </View>
              );
            })}

            {hidden > 0 ? (
              <View style={styles.moreCard}>
                <Text style={styles.moreCount}>+{hidden}</Text>
                <Text style={styles.moreLabel}>
                  more {hidden === 1 ? "class" : "classes"}
                </Text>
              </View>
            ) : null}
          </ScrollView>
        )}

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText} numberOfLines={1}>
            {nextLabel}
          </Text>

          <View style={styles.footerBtns}>
            <Pressable
              onPress={onPress}
              style={({ pressed }) => [
                styles.footerBtn,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.footerBtnText}>Bell Schedule</Text>
            </Pressable>

            <Pressable
              onPress={onPress}
              style={({ pressed }) => [
                styles.footerBtn,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.footerBtnText}>Teacher Notes</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const RADIUS = 24;

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS,
    overflow: "hidden",
    backgroundColor: "#FFFDF8",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
  inner: {
    padding: 14,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  headerArt: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerArtImg: { width: 44, height: 44 },
  headerTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 1,
    fontWeight: "500",
  },
  viewWeekBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "rgba(255,255,255,0.7)",
  },
  viewWeekText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#334155",
  },

  empty: {
    alignItems: "center",
    paddingVertical: 26,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 10,
  },
  emptySub: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
  },

  rowScroll: {
    marginHorizontal: -14,
  },
  rowContent: {
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 4,
    flexGrow: 0,
  },
  classCard: {
    width: 112,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingTop: 12,
    paddingBottom: 10,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  classArtWrap: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  classArtImg: { width: 44, height: 44 },
  classTime: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
  },
  classSubject: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 1,
    textAlign: "center",
  },
  metaPill: {
    marginTop: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#F8FAFC",
    maxWidth: "100%",
  },
  metaText: {
    fontSize: 9,
    color: "#64748B",
    fontWeight: "500",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 6,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },

  moreCard: {
    width: 92,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  moreCount: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  moreLabel: {
    fontSize: 10,
    color: "#64748B",
    textAlign: "center",
    marginTop: 2,
  },

  footer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(15,23,42,0.06)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 11,
    color: "#64748B",
    flex: 1,
    paddingRight: 8,
    fontWeight: "500",
  },
  footerBtns: {
    flexDirection: "row",
    gap: 6,
  },
  footerBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  footerBtnText: {
    fontSize: 10.5,
    fontWeight: "600",
    color: "#334155",
  },
});

export default memo(TimetableCard);