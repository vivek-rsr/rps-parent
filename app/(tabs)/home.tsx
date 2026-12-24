import AttendanceCard from "@/components/home/AttendanceCard";
import FeatureGrid from "@/components/home/FeatureGrid";
import TimetableCard from "@/components/home/TimetableCard";
import FeeBar from "@/components/home/FeeBar";
import {
  AppText,
  Avatar,
  Card,
  ErrorState,
  Icon,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import type { FeatureKey } from "@/constants/features";
import { Colors } from "@/constants/theme";
import { useDashboard } from "@/hooks/use-dashboard";
import { useFeaturePress } from "@/hooks/use-feature-press";
import { formatEventDate, greeting, toTitleCase } from "@/utils/format";
import { getStudentPhotoUrl } from "@/utils/student";
import { Pressable, StyleSheet, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef } from "react";
import { useApiData } from "@/hooks/use-api-data";
import { useReceiptPreview } from "@/hooks/use-receipt-preview";
import { getFees } from "@/services/FeesService";
import type { FeeOverview } from "@/types/fees";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
// add to imports
import EventsCarousel from "@/components/home/EventsCarousel";

const fetchFees = () => getFees();

const HERO_HEIGHT = 220;
const BLURHASH =
  "|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7fQayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQ";

export default function HomeScreen() {
  const router = useRouter();
  const toast = useToast();
  const onFeaturePress = useFeaturePress();

  const {
    data,
    unreadCount,
    loading,
    refreshing,
    error,
    refresh,
    retry,
    refreshUnread,
  } = useDashboard();

  useFocusEffect(
    useCallback(() => {
      void refreshUnread();
    }, [refreshUnread])
  );

  // The fee bar is optional: if fees fail to load, it is simply not shown.
  const { data: fees, refresh: refreshFees } = useApiData<FeeOverview | null>(
    fetchFees,
    "Could not load fee details."
  );
  const openReceipt = useReceiptPreview();

  // Parallax scroll value for the hero.
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [0, HERO_HEIGHT],
          [0, HERO_HEIGHT * 0.4],
          "clamp"
        ),
      },
    ],
  }));

  const heroImageStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(scrollY.value, [0, HERO_HEIGHT], [1, 1.15], "clamp") },
    ],
  }));

  if (loading) {
    return (
      <Screen edges={["top"]}>
        <Loader message="Loading dashboard" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen edges={["top"]}>
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  const student = data?.student;
  const childName = toTitleCase(student?.stud_name ?? "");

  const photo =
    student?.student_profile_pic ??
    getStudentPhotoUrl(student?.stud_profile_pic);

  const events = data?.events ?? [];

  const quickAccess: FeatureKey[] = [
    "mcq",
    "homework",
    "notes",
    "questionBank",
    "subjects",
    "complaints",
    "events",
    ...(data?.gatePassVisible ? (["gatePass"] as FeatureKey[]) : []),
  ];

  const handleRefresh = async () => {
    const [message] = await Promise.all([refresh(), refreshFees()]);
    if (message) toast.show(message, "error");
  };

  return (
    <Screen
      scroll
      edges={["top"]}
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      {/* ================= 3D PARALLAX HERO ================= */}
      <Animated.View style={[styles.heroWrap, heroStyle]}>
        {/* Backdrop image (parallax) */}
        <Animated.View style={[StyleSheet.absoluteFill, heroImageStyle]}>
          <Image
            source={require("@/assets/images/home-screen.webp")}
            placeholder={{ blurhash: BLURHASH }}
            contentFit="cover"
            transition={400}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Gradient scrim for legibility */}
        <LinearGradient
          colors={[
            "rgba(15,23,42,0.10)",
            "rgba(15,23,42,0.55)",
            "rgba(15,23,42,0.85)",
          ]}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />

        {/* Top-right notification pill */}
        <View style={styles.heroTopRow}>
          <Pressable
            onPress={() => router.push("/notifications")}
            accessibilityRole="button"
            accessibilityLabel={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            style={styles.notifBtn}
          >
            <BlurView intensity={40} tint="light" style={styles.notifBlur}>
              <Icon name="bell-outline" size={21} color="#FFFFFF" />
              {unreadCount > 0 ? (
                <View className="absolute -right-1 -top-1 min-w-[19px] items-center rounded-full border-2 border-background bg-danger px-1">
                  <AppText variant="label" tone="inverse">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </AppText>
                </View>
              ) : null}
            </BlurView>
          </Pressable>
        </View>

        {/* Greeting + avatar */}
        <View style={styles.heroContent}>
          <View style={styles.avatarRing}>
            <Avatar name={childName || "Student"} uri={photo} size={56} />
          </View>

          <View className="ml-3 flex-1">
            <AppText tone="inverse" className="text-[12px] font-medium">
              {greeting()}
            </AppText>
            <AppText
              variant="h2"
              tone="inverse"
              numberOfLines={1}
              className="mt-0.5"
            >
              {childName || "Welcome"}
            </AppText>
            <View className="mt-1 flex-row items-center">
              <View className="h-1.5 w-1.5 rounded-full bg-accent" />
              <AppText tone="inverse" className="ml-1.5 text-[11px] opacity-80">
                Parent dashboard
              </AppText>
            </View>
          </View>
        </View>
      </Animated.View>

      {/* ================= CONTENT ================= */}
      <View style={styles.content}>
        {/* FEE BAR (unchanged logic) */}
        {fees ? (
          <FeeBar
            overview={fees}
            className="mb-4"
            onPress={() => router.push("/fees")}
            onReceipt={(order) => openReceipt(fees, order)}
          />
        ) : null}

        {/* ATTENDANCE (unchanged logic) */}
        <AttendanceCard
          attendance={data?.attendance}
          onPress={() => onFeaturePress("attendance")}
          className="mb-5"

        />

        {/* TIMETABLE (unchanged logic) */}
        <View className="mb-6">
          <TimetableCard
            entries={data?.timeTable ?? []}
            onPress={() => onFeaturePress("timetable")}
          />
        </View>


        {/* EVENTS CAROUSEL (auto-hides if no upcoming events) */}
        {/* <EventsCarousel
          events={
            (events ?? []).map((e) => ({
              id: e.id,
              title: e.title,
              subtitle: e.description ?? undefined,
              date: e.date,
              time: e.time,
              location: e.location,
              participateFormUrl: "https://forms.gle/REPLACE_WITH_REAL_FORM", // ← use real field from API when ready
              colors: ["#FB923C", "#EA580C"],
            }))
          }
        /> */}

        <EventsCarousel
          events={(events ?? []).map((e) => ({
            id: String(e.id),
            title: e.title,
            subtitle: (e as any).description ?? undefined,
            date: e.date,
            time: e.time,
            location: e.location,
            // No participateFormUrl → tapping opens /event (the WebView handoff)
            colors: ["#FB923C", "#EA580C"],
          }))}
        />
        {/* QUICK ACCESS HEADER */}
        <View className="mb-3 flex-row items-center justify-between">
          <View>
            <AppText variant="h3">Quick access</AppText>
            <AppText variant="caption" tone="muted" className="mt-0.5">
              Everything your child needs
            </AppText>
          </View>

          <LinearGradient
            colors={[Colors.primary, Colors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.countChip}
          >
            <AppText className="text-xs font-semibold text-white">
              {quickAccess.length} services
            </AppText>
          </LinearGradient>
        </View>

        <FeatureGrid keys={quickAccess} onPress={onFeaturePress} />

        {/* UPCOMING EVENTS */}
        {events.length > 0 ? (
          <View className="mt-7 mb-4">
            <View className="mb-3 flex-row items-center justify-between">
              <View>
                <AppText variant="h3">Upcoming events</AppText>
                <AppText variant="caption" tone="muted" className="mt-0.5">
                  What's happening at school
                </AppText>
              </View>

              <View className="h-9 w-9 items-center justify-center rounded-xl bg-accent-soft">
                <Icon name="calendar-star" size={19} color={Colors.accent} />
              </View>
            </View>

            <View className="gap-3">
              {events.map((event) => (
                <Card key={event.id} padding={3} gap={2}>
                  <View className="flex-row items-start">
                    <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-primary-soft">
                      <Icon
                        name="calendar-outline"
                        size={21}
                        color={Colors.primary}
                      />
                    </View>

                    <View className="flex-1">
                      <AppText variant="bodyBold">{event.title}</AppText>

                      <AppText variant="caption" tone="muted" className="mt-1">
                        {formatEventDate(event.date, event.time)}
                      </AppText>
                    </View>

                    <Icon
                      name="chevron-right"
                      size={19}
                      color={Colors.silver}
                    />
                  </View>

                  {event.location ? (
                    <View className="ml-14 flex-row items-center">
                      <Icon name="map-pin" size={13} color={Colors.textMuted} />
                      <AppText variant="caption" tone="muted" className="ml-1">
                        {event.location}
                      </AppText>
                    </View>
                  ) : null}
                </Card>
              ))}
            </View>
          </View>
        ) : null}

        {/* FOOTER */}
        <View className="items-center py-5">
          <LinearGradient
            colors={[Colors.primary, Colors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.footerMark}
          />

        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroWrap: {
    height: HERO_HEIGHT,
    marginHorizontal: -16,
    marginTop: -8,
    // borderRadius: 28,
    overflow: "hidden",
    justifyContent: "flex-end",
    backgroundColor: Colors.primaryDark,
  },
  heroTopRow: {
    position: "absolute",
    top: 16,
    right: 16,
    flexDirection: "row",
  },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: "hidden",
  },
  notifBlur: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  heroContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  avatarRing: {
    borderRadius: 999,
    padding: 2,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.7)",
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  content: {
    marginTop: 20,
    paddingBottom: 24,
  },
  countChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  footerMark: {
    height: 4,
    width: 40,
    borderRadius: 2,
  },
});