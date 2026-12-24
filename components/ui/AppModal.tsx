import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { useEffect } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

type Props = {
  visible: boolean;
  onClose: () => void;
  dismissable?: boolean;
  children: ReactNode;
};

const SPRING = { damping: 18, stiffness: 240, mass: 0.8 };
const isIOS = Platform.OS === "ios";

export default function AppModal({
  visible,
  onClose,
  dismissable = true,
  children,
}: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      progress.value = withSpring(1, SPRING);
    } else {
      progress.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.quad) });
    }
  }, [visible, progress]);

  const sheetStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { scale: 0.92 + progress.value * 0.08 },
      { translateY: (1 - progress.value) * 18 },
    ],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        if (dismissable) onClose();
      }}
    >
      <View style={styles.root}>
        {/* Backdrop */}
        <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
          {isIOS ? (
            <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFill} />
          ) : (
            <View style={[StyleSheet.absoluteFill, styles.androidBackdrop]} />
          )}
          <View style={styles.scrim} />
        </Animated.View>

        {/* Outside tap to dismiss */}
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (dismissable) onClose();
          }}
        />

        {/* Sheet */}
        <Animated.View style={[styles.sheetWrap, sheetStyle]}>
          <View style={styles.sheet}>
            {/* Subtle top sheen */}
            <LinearGradient
              colors={["rgba(255,255,255,0.9)", "rgba(255,255,255,0)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.7, y: 0.8 }}
              style={styles.sheen}
              pointerEvents="none"
            />
            {/* Top grabber accent */}
            <View style={styles.grabber} />
            {children}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  androidBackdrop: {
    backgroundColor: "rgba(15,23,42,0.55)",
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(15,23,42,0.32)",
  },
  sheetWrap: {
    width: "100%",
    maxWidth: 420,
  },
  sheet: {
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.22,
    shadowRadius: 28,
    elevation: 16,
  },
  sheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  grabber: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(15,23,42,0.12)",
    marginBottom: 14,
  },
});