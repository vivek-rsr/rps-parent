import { LinearGradient } from "expo-linear-gradient";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "./AppText";
import Icon, { type IconName } from "./Icon";

type ToastType = "success" | "error" | "info";

type ToastState = { message: string; type: ToastType } | null;

type ToastContextValue = {
  show: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_STYLES: Record<
  ToastType,
  { icon: IconName; colors: [string, string]; shadow: string }
> = {
  success: {
    icon: "check-circle-outline",
    colors: ["#34D399", "#059669"],
    shadow: "#059669",
  },
  error: {
    icon: "alert-circle-outline",
    colors: ["#FB7185", "#E11D48"],
    shadow: "#E11D48",
  },
  info: {
    icon: "information-outline",
    colors: ["#38BDF8", "#0284C7"],
    shadow: "#0284C7",
  },
};

const VISIBLE_MS = 3000;
const SPRING = { damping: 18, stiffness: 220, mass: 0.8 };

export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 0 = hidden, 1 = visible
  const progress = useSharedValue(0);

  const hide = useCallback(() => {
    progress.value = withTiming(
      0,
      { duration: 180, easing: Easing.out(Easing.quad) },
      (finished) => {
        if (finished) {
          // Clearing state on the JS thread when the animation completes
          // is fine — the exit is already done on the UI thread.
        }
      }
    );
    // Remove from tree shortly after the fade-out starts
    setTimeout(() => setToast(null), 200);
  }, [progress]);

  const show = useCallback(
    (message: string, type: ToastType = "info") => {
      if (timer.current) clearTimeout(timer.current);

      setToast({ message, type });
      progress.value = 0;
      progress.value = withSpring(1, SPRING);

      timer.current = setTimeout(hide, VISIBLE_MS);
    },
    [hide, progress]
  );

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const value = useMemo(() => ({ show }), [show]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { translateY: (1 - progress.value) * -24 },
      { scale: 0.96 + progress.value * 0.04 },
    ],
  }));

  return (
    <ToastContext.Provider value={value}>
      {children}

      {toast ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.container,
            { top: insets.top + 8 },
            containerStyle,
          ]}
        >
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.toastShadow,
              { shadowColor: TOAST_STYLES[toast.type].shadow },
            ]}
          >
            <LinearGradient
              colors={TOAST_STYLES[toast.type].colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.toastBody}
            >
              {/* Soft top sheen */}
              <LinearGradient
                colors={["rgba(255,255,255,0.28)", "rgba(255,255,255,0)"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.7, y: 0.8 }}
                style={styles.sheen}
                pointerEvents="none"
              />

              <View style={styles.iconWrap}>
                <Icon
                  name={TOAST_STYLES[toast.type].icon}
                  size={20}
                  color="#FFFFFF"
                />
              </View>

              <AppText
                variant="bodyBold"
                tone="inverse"
                numberOfLines={2}
                style={styles.message}
              >
                {toast.message}
              </AppText>
            </LinearGradient>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside <ToastProvider>");
  }
  return ctx;
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 999,
  },
  toastShadow: {
    borderRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10,
  },
  toastBody: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  sheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 28,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.22)",
    marginRight: 10,
  },
  message: {
    flex: 1,
  },
});