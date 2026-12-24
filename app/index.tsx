
import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import ApiService from "@/services/ApiService";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  View, Image,
} from "react-native";

const MIN_SPLASH_MS = 1200;
const SESSION_CHECK_TIMEOUT_MS = 8000;

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  fallback: T
): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      }
    );
  });
}

export default function SplashRoute() {
  const router = useRouter();

  const [fade] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.88));
  const [slide] = useState(() => new Animated.Value(18));

  const started = useRef(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.timing(slide, {
        toValue: 0,
        duration: 750,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, scale, slide]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const start = async () => {
      await SplashScreen.hideAsync().catch(() => { });

      const [session] = await Promise.all([
        withTimeout(
          ApiService.checkSession(),
          SESSION_CHECK_TIMEOUT_MS,
          "unknown" as const
        ),
        wait(MIN_SPLASH_MS),
      ]);

      router.replace(session === "invalid" ? "/login" : "/home");
    };

    void start();
  }, [router]);

  return (
    <View className="flex-1 items-center justify-center bg-primary px-8">
      <StatusBar style="light" />

      {/* Decorative background elements */}
      <View
        className="absolute -right-24 -top-24 h-80 w-80 rounded-full"
        style={{
          backgroundColor: "rgba(255,255,255,0.035)",
        }}
      />

      <View
        className="absolute -bottom-32 -left-28 h-96 w-96 rounded-full"
        style={{
          backgroundColor: "rgba(255,255,255,0.035)",
        }}
      />

      <Animated.View
        style={{
          opacity: fade,
          transform: [
            { scale },
            { translateY: slide },
          ],
          alignItems: "center",
        }}
      >
        {/* Brand Logo */}
        <View className="mb-8 items-center justify-center">
          <Image
            source={require("@/assets/images/LOGO.png")}
            style={{ width: 150, height: 150 }}
            resizeMode="contain"
          />

          {/* Gold accent */}
          <View
            className="absolute -bottom-2 h-1.5 w-10 rounded-full"
            style={{ backgroundColor: Colors.accent }}
          />
        </View>
        {/* Brand Name */}
        <AppText
          variant="h1"
          tone="inverse"
          className="text-center tracking-wider"
        >
          Parent Portal
        </AppText>

        <View className="mt-4 flex-row items-center">
          <View
            className="h-[1px] w-8"
            style={{ backgroundColor: "rgba(255,255,255,0.4)" }}
          />

          <AppText
            className="mx-3 text-[10px] font-semibold tracking-[3px]"
            style={{ color: Colors.accent }}
          >
            CONNECT • CARE • GROW
          </AppText>

          <View
            className="h-[1px] w-8"
            style={{ backgroundColor: "rgba(255,255,255,0.4)" }}
          />
        </View>

        <AppText
          tone="inverse"
          className="mt-4 text-center text-sm leading-6 opacity-75"
        >
          Stay connected with your child's school
        </AppText>
      </Animated.View>

      {/* Loading Indicator */}
      <View className="absolute bottom-16 items-center">
        <ActivityIndicator
          size="small"
          color={Colors.accent}
        />

        <AppText
          className="mt-3 text-[10px] font-medium tracking-[2px]"
          style={{ color: "rgba(255,255,255,0.65)" }}
        >
          PREPARING YOUR EXPERIENCE
        </AppText>
      </View>

      {/* Bottom Brand Accent */}
      <View className="absolute bottom-0 left-0 right-0 h-1">
        <View
          className="h-full w-1/3 self-center rounded-full"
          style={{ backgroundColor: Colors.accent }}
        />
      </View>
    </View>
  );
}
