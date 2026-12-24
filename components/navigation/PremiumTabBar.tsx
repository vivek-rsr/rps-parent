
import { Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as Haptics from "expo-haptics";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useCallback } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TabConfig = {
  name: string;
  title: string;
  icon: string;
  iconFocused: string;
};

export const TABS: TabConfig[] = [
  {
    name: "home",
    title: "Home",
    icon: "home-variant-outline",
    iconFocused: "home-variant",
  },
  {
    name: "academics",
    title: "Academics",
    icon: "school-outline",
    iconFocused: "school",
  },
  {
    name: "fees",
    title: "Fees",
    icon: "wallet-outline",
    iconFocused: "wallet",
  },
  {
    name: "profile",
    title: "Profile",
    icon: "account-outline",
    iconFocused: "account",
  },
];

const SPRING = { damping: 15, stiffness: 230, mass: 0.8 };
const BAR_HEIGHT = 68;
const BUBBLE = 52;
const BUBBLE_LIFT = 26;
const isIOS = Platform.OS === "ios";

const TabItem = memo(function TabItem({
  config,
  focused,
  onPress,
}: {
  config: TabConfig;
  focused: boolean;
  onPress: () => void;
}) {
  const progress = useSharedValue(focused ? 1 : 0);
  const press = useSharedValue(0);

  progress.value = withSpring(focused ? 1 : 0, SPRING);

  const bubbleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 1]),
    transform: [
      {
        translateY: interpolate(
          progress.value,
          [0, 1],
          [0, -BUBBLE_LIFT]
        ),
      },
      {
        scale: interpolate(progress.value, [0, 1], [0.7, 1]),
      },
    ],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          progress.value,
          [0, 1],
          [0, -BUBBLE_LIFT]
        ),
      },
      {
        scale: interpolate(progress.value, [0, 1], [1, 1.12]),
      },
    ],
  }));

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(press.value, [0, 1], [1, 0.94]) }],
  }));

  const handlePressIn = useCallback(() => {
    press.value = withSpring(1, SPRING);
  }, [press]);

  const handlePressOut = useCallback(() => {
    press.value = withSpring(0, SPRING);
  }, [press]);

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  }, [onPress]);

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={config.title}
      style={styles.pressArea}
      hitSlop={8}
    >
      <Animated.View style={[styles.item, pressStyle]}>
        {/* Active circular bubble */}
        <Animated.View
          pointerEvents="none"
          style={[styles.bubble, bubbleStyle]}
        >
          <LinearGradient
            colors={[`${Colors.accent}F2`, `${Colors.accent}CC`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bubbleGradient}
          />

          <View style={styles.bubbleRing} />
        </Animated.View>

        {/* Tab icon */}
        <Animated.View style={[styles.iconWrap, iconStyle]}>
          <Icon
            name={focused ? config.iconFocused : config.icon}
            size={22}
            color={focused ? "#FFFFFF" : Colors.textMuted}
          />
        </Animated.View>

        {/* Tab label */}
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            {
              color: focused ? Colors.primaryDark : Colors.textMuted,
            },
          ]}
        >
          {config.title}
        </Text>
      </Animated.View>
    </Pressable>
  );
});

export default function PremiumTabBar({
  state,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      <View style={styles.stage}>
        {/* Glass pill */}
        <View style={styles.pill}>
          {isIOS ? (
            <BlurView
              intensity={55}
              tint="systemChromeMaterial"
              style={styles.fill}
            >
              <View style={styles.tint} />
            </BlurView>
          ) : (
            <View style={[styles.fill, styles.androidFill]}>
              <LinearGradient
                colors={[
                  "rgba(255,255,255,0.72)",
                  "rgba(255,255,255,0.55)",
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            </View>
          )}

          <View style={styles.highlight} pointerEvents="none" />
        </View>

        {/* Tab row */}
        <View style={styles.row} pointerEvents="box-none">
          {state.routes.map((route, index) => {
            const config = TABS.find((t) => t.name === route.name);

            if (!config) return null;

            const focused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <TabItem
                key={route.key}
                config={config}
                focused={focused}
                onPress={onPress}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    backgroundColor: "transparent",
    overflow: "visible",
    zIndex: 100,
  },

  stage: {
    paddingTop: BUBBLE_LIFT,
    overflow: "visible",
    zIndex: 10,
  },

  pill: {
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 22,
    elevation: 16,
    backgroundColor: "transparent",
    overflow: "visible",
  },

  fill: {
    flex: 1,
    borderRadius: BAR_HEIGHT / 2,
    overflow: "hidden",
  },

  tint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.16)",
  },

  androidFill: {
    backgroundColor: "rgba(255,255,255,0.68)",
  },

  highlight: {
    position: "absolute",
    top: 1,
    left: 28,
    right: 28,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: "rgba(255,255,255,0.55)",
    borderRadius: 1,
  },

  row: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: BAR_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    overflow: "visible",
    zIndex: 20,
    elevation: 20,
  },

  pressArea: {
    flex: 1,
    height: BAR_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },

  item: {
    alignItems: "center",
    justifyContent: "center",
    height: BAR_HEIGHT,
    width: "100%",
    gap: 4,
    overflow: "visible",
  },

  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
    height: 24,
    zIndex: 2,
  },

  bubble: {
    position: "absolute",
    top: 6,
    width: BUBBLE,
    height: BUBBLE,
    borderRadius: BUBBLE / 2,
    overflow: "visible",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 12,
    backgroundColor: Colors.accent,
    zIndex: 1,
  },

  bubbleGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: BUBBLE / 2,
  },

  bubbleRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: BUBBLE / 2,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.55)",
  },

  label: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.2,
    zIndex: 2,
  },
});
