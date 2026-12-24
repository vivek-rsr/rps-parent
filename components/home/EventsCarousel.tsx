import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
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

// ── TYPES & DUMMY DATA ───────────────────────────────────────────────
export type UpcomingEvent = {
  id: string;
  title: string;
  subtitle?: string;
  date: string;
  time?: string;
  location?: string;
  image?: number | string;
  colors?: [string, string];
};

const daysFromNow = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
};

const DUMMY_EVENTS: UpcomingEvent[] = [
  {
    id: "evt-1",
    title: "Annual Sports Day",
    subtitle: "Track & field, relay races, and fun games for all students.",
    date: daysFromNow(5),
    time: "9:00 AM",
    location: "School Ground",
    colors: ["#FB923C", "#EA580C"],
  },
  {
    id: "evt-2",
    title: "Science Exhibition",
    subtitle: "Showcase your science projects and win exciting prizes.",
    date: daysFromNow(12),
    time: "10:30 AM",
    location: "Auditorium",
    colors: ["#38BDF8", "#0284C7"],
  },
  {
    id: "evt-3",
    title: "Cultural Fest",
    subtitle: "Music, dance, and drama performances by students.",
    date: daysFromNow(20),
    time: "5:00 PM",
    location: "Main Hall",
    colors: ["#C084FC", "#7E22CE"],
  },
];

const PLACEHOLDER_IMAGE = require("@/assets/images/features/events.png");

const { width: SCREEN_W } = Dimensions.get("window");
const CARD_W = SCREEN_W - 48;
const CARD_GAP = 12;

// ── HELPERS ──────────────────────────────────────────────────────────
function formatEventDay(iso: string) {
  const d = new Date(iso);
  return {
    day: d.getDate().toString().padStart(2, "0"),
    month: d.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    weekday: d.toLocaleString("en-US", { weekday: "short" }),
  };
}

function isUpcoming(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d.getTime() >= today.getTime();
}

function useFloat(amplitude = 4, duration = 1700) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withRepeat(
      withSequence(
        withTiming(-amplitude, { duration, easing: Easing.inOut(Easing.sin) }),
        withTiming(amplitude * 0.6, {
          duration,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      true
    );
  }, [v, amplitude, duration]);
  return useAnimatedStyle(() => ({
    transform: [{ translateY: v.value }, { rotate: `${v.value * 0.3}deg` }],
  }));
}

// ── EVENT CARD ───────────────────────────────────────────────────────
const EventCard = memo(function EventCard({
  event,
  index,
}: {
  event: UpcomingEvent;
  index: number;
}) {
  const router = useRouter();
  const floatStyle = useFloat(4, 1700 + index * 120);
  const { day, month, weekday } = formatEventDay(event.date);
  const imageSource =
    typeof event.image === "number"
      ? event.image
      : event.image
      ? { uri: event.image }
      : PLACEHOLDER_IMAGE;

  const colors = event.colors ?? ["#FB923C", "#EA580C"];

  const handlePress = () => {
    // Opens the WebView portal which fetches the fresh signed handoff URL
    router.push("/event");
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${event.title}`}
      style={({ pressed }) => [
        styles.cardShadow,
        pressed && { transform: [{ scale: 0.985 }], opacity: 0.94 },
      ]}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <LinearGradient
          colors={["rgba(255,255,255,0.25)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 0.8 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* TOP ROW */}
        <View style={styles.topRow}>
          <View style={styles.dateBadge}>
            <Text style={styles.dateDay}>{day}</Text>
            <Text style={styles.dateMonth}>{month}</Text>
            <Text style={styles.dateWeekday}>{weekday}</Text>
          </View>

          <Animated.View style={[styles.artWrap, floatStyle]} pointerEvents="none">
            <View style={styles.artHalo} />
            <Image
              source={imageSource}
              style={styles.artImg}
              contentFit="contain"
              transition={200}
            />
          </Animated.View>
        </View>

        {/* MIDDLE */}
        <View style={styles.body}>
          <Text numberOfLines={1} style={styles.title}>
            {event.title}
          </Text>

          {event.subtitle ? (
            <Text numberOfLines={2} style={styles.subtitle}>
              {event.subtitle}
            </Text>
          ) : null}

          <View style={styles.metaRow}>
            {event.time ? (
              <View style={styles.metaChip}>
                <Icon
                  name="clock-outline"
                  size={12}
                  color="rgba(255,255,255,0.95)"
                />
                <Text style={styles.metaText}>{event.time}</Text>
              </View>
            ) : null}

            {event.location ? (
              <View style={styles.metaChip}>
                <Icon
                  name="map-marker-outline"
                  size={12}
                  color="rgba(255,255,255,0.95)"
                />
                <Text style={styles.metaText} numberOfLines={1}>
                  {event.location}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* FOOTER HINT */}
        <View style={styles.footerHint}>
          <Text style={styles.footerHintText}>Tap to open events</Text>
          <Icon name="arrow-right" size={14} color="#FFFFFF" />
        </View>
      </LinearGradient>
    </Pressable>
  );
});

// ── MAIN CAROUSEL ────────────────────────────────────────────────────
type Props = {
  events?: UpcomingEvent[];
  onSeeAll?: () => void;
};

export default function EventsCarousel({
  events = DUMMY_EVENTS,
  onSeeAll,
}: Props) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<FlatList<UpcomingEvent>>(null);

  const upcoming = events.filter((e) => isUpcoming(e.date));
  if (upcoming.length === 0) return null;

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const idx = Math.round(offsetX / (CARD_W + CARD_GAP));
    setActiveIndex(Math.max(0, Math.min(idx, upcoming.length - 1)));
  };

  const handleSeeAll = () => {
    if (onSeeAll) onSeeAll();
    else router.push("/event");
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <AppText variant="h3">Upcoming events</AppText>
          <AppText variant="caption" tone="muted" style={styles.headerSub}>
            Tap a card to open the events portal
          </AppText>
        </View>

        <Pressable
          onPress={handleSeeAll}
          style={({ pressed }) => [
            styles.seeAllBtn,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text style={styles.seeAllText}>See all</Text>
          <Icon name="arrow-right" size={14} color={Colors.primary} />
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={upcoming}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + CARD_GAP}
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        renderItem={({ item, index }) => (
          <View style={{ width: CARD_W, marginRight: CARD_GAP }}>
            <EventCard event={item} index={index} />
          </View>
        )}
      />

      {upcoming.length > 1 ? (
        <View style={styles.dotsRow}>
          {upcoming.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

// ── STYLES ───────────────────────────────────────────────────────────
const RADIUS = 24;

const styles = StyleSheet.create({
  wrap: { marginBottom: 24 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    marginHorizontal: 2,
  },
  headerSub: { marginTop: 2 },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#E8F4FD",
  },
  seeAllText: { fontSize: 11.5, fontWeight: "700", color: Colors.primary },

  listContent: { paddingHorizontal: 2, paddingVertical: 6 },

  cardShadow: {
    borderRadius: RADIUS,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
    backgroundColor: "#fff",
  },
  card: {
    borderRadius: RADIUS,
    padding: 16,
    minHeight: 220,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    justifyContent: "space-between",
  },

  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    height: 80,
  },
  dateBadge: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    minWidth: 54,
  },
  dateDay: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    lineHeight: 22,
  },
  dateMonth: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  dateWeekday: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 8.5,
    fontWeight: "600",
    marginTop: 1,
  },

  artWrap: {
    width: 84,
    height: 84,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -6,
    marginRight: -6,
  },
  artHalo: {
    position: "absolute",
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  artImg: { width: 78, height: 78 },

  body: { marginTop: 6 },
  title: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 0.1,
  },
  subtitle: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 12.5,
    fontWeight: "500",
    marginTop: 4,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 4,
    maxWidth: "75%",
  },
  metaText: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 10.5,
    fontWeight: "600",
  },

  footerHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.25)",
  },
  footerHintText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },

  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 10,
  },
  dot: { height: 6, borderRadius: 3 },
  dotActive: { width: 22, backgroundColor: Colors.primary },
  dotInactive: { width: 6, backgroundColor: "rgba(15,23,42,0.18)" },
});