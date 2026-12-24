
import { AppText, Button, Screen } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { resetToHome } from "@/utils/navigation";
import { markTourSeen } from "@/utils/welcome";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import LottieView from "lottie-react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import {
  FlatList,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

type Slide = {
  id: string;
  animation: any;
  title: string;
  message: string;
  eyebrow: string;
};

const SLIDES: Slide[] = [
  {
    id: "welcome",
    animation: require("@/assets/animations/intro-1.json"),
    eyebrow: "WELCOME ABOARD",
    title: "Your child's school life, all in one place.",
    message:
      "Stay connected with everything happening at school through one simple, seamless experience.",
  },
  {
    id: "days",
    animation: require("@/assets/animations/intro-2.json"),
    eyebrow: "EVERYDAY CONNECTION",
    title: "Stay on top of every school day.",
    message:
      "Keep track of attendance, daily timetables and subjects without missing a thing.",
  },
  {
    id: "study",
    animation: require("@/assets/animations/intro-3.json"),
    eyebrow: "LEARNING MADE SIMPLE",
    title: "Be part of their learning journey.",
    message:
      "Access homework, download study notes and explore question banks to support learning at home.",
  },
  {
    id: "school",
    animation: require("@/assets/animations/intro-4.json"),
    eyebrow: "SCHOOL, SIMPLIFIED",
    title: "Everything important, within reach.",
    message:
      "Manage fees, download receipts, request gate passes, raise complaints and stay updated on school events.",
  },
];

export default function WelcomeScreen() {
  const { mobile, replay } = useLocalSearchParams<{
    mobile?: string;
    replay?: string;
  }>();

  const isReplay = replay === "true";
  const router = useRouter();
  const { width } = useWindowDimensions();

  const listRef = useRef<FlatList<Slide>>(null);

  const [index, setIndex] = useState(0);
  const [pageHeight, setPageHeight] = useState(0);
  const [finishing, setFinishing] = useState(false);

  const progress = useSharedValue(0);

  const isLast = index === SLIDES.length - 1;

  useEffect(() => {
    if (!isReplay && mobile) {
      void markTourSeen(mobile);
    }
  }, [isReplay, mobile]);

  useEffect(() => {
    progress.value = withSpring(index + 1, {
      damping: 18,
      stiffness: 100,
    });
  }, [index, progress]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${(progress.value / SLIDES.length) * 100}%`,
  }));

  const handleScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const newIndex = Math.round(
      e.nativeEvent.contentOffset.x / width
    );

    setIndex(newIndex);
  };

  const finish = () => {
    if (finishing) return;

    if (isReplay) {
      router.back();
      return;
    }

    setFinishing(true);
    resetToHome(router);
  };

  const goNext = () => {
    if (isLast) {
      finish();
      return;
    }

    const next = index + 1;

    listRef.current?.scrollToIndex({
      index: next,
      animated: true,
    });

    setIndex(next);
  };

  return (
    <Screen padded={false}>
      <View className="flex-1 bg-background">

        {/* TOP BAR */}
        <Animated.View
          entering={FadeInDown.duration(600)}
          className="h-14 flex-row items-center justify-between px-6"
        >
          <View className="flex-row items-center gap-2">
            <View className="h-2 w-2 rounded-full bg-primary" />

            <AppText className="text-xs font-bold tracking-widest text-primary">
              PARENT PORTAL
            </AppText>
          </View>

          {!isLast ? (
            <Button
              title="Skip"
              variant="ghost"
              size="sm"
              fullWidth={false}
              disabled={finishing}
              onPress={finish}
            />
          ) : (
            <View className="rounded-full bg-primary-soft px-3 py-1.5">
              <AppText className="text-xs font-semibold text-primary">
                Almost there
              </AppText>
            </View>
          )}
        </Animated.View>

        {/* SLIDES */}
        <View
          className="flex-1"
          onLayout={(e) =>
            setPageHeight(e.nativeEvent.layout.height)
          }
        >
          {pageHeight > 0 && (
            <FlatList
              ref={listRef}
              data={SLIDES}
              keyExtractor={(slide) => slide.id}
              horizontal
              pagingEnabled
              bounces={false}
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleScrollEnd}
              getItemLayout={(_, i) => ({
                length: width,
                offset: width * i,
                index: i,
              })}
              renderItem={({ item, index: slideIndex }) => (
                <View
                  style={{
                    width,
                    height: pageHeight,
                  }}
                  className="items-center justify-center px-7"
                >

                  {/* ANIMATED LOTTIE */}
                  <Animated.View
                    key={`animation-${slideIndex}-${index}`}
                    entering={ZoomIn.duration(700).springify()}
                    className="mb-8 h-64 w-64 items-center justify-center"
                  >
                    <LottieView
                      source={item.animation}
                      autoPlay
                      loop
                      style={{
                        width: 260,
                        height: 260,
                      }}
                      resizeMode="contain"
                    />
                  </Animated.View>

                  {/* ANIMATED TEXT */}
                  <Animated.View
                    key={`content-${slideIndex}-${index}`}
                    entering={FadeInUp.delay(200).duration(700)}
                    className="w-full items-center"
                  >
                    <Animated.View
                      entering={FadeIn.duration(500)}
                      className="mb-4 rounded-full bg-primary-soft px-4 py-2"
                    >
                      <AppText className="text-[10px] font-bold tracking-[2px] text-primary">
                        {item.eyebrow}
                      </AppText>
                    </Animated.View>

                    <AppText
                      variant="h2"
                      className="px-2 text-center leading-9"
                    >
                      {item.title}
                    </AppText>

                    <AppText
                      tone="muted"
                      className="mt-4 max-w-[320px] text-center leading-6"
                    >
                      {item.message}
                    </AppText>
                  </Animated.View>
                </View>
              )}
            />
          )}
        </View>

        {/* BOTTOM NAVIGATION */}
        <Animated.View
          entering={FadeInUp.delay(300).duration(700)}
          className="px-7 pb-7 pt-4"
        >
          <View className="mb-6 flex-row items-center justify-between">

            <AppText
              tone="muted"
              className="text-xs font-semibold tracking-wider"
            >
              {`0${index + 1} / 0${SLIDES.length}`}
            </AppText>

            {/* ANIMATED DOTS */}
            <View
              accessible
              accessibilityLabel={`Step ${index + 1} of ${SLIDES.length}`}
              className="flex-row items-center gap-2"
            >
              {SLIDES.map((slide, i) => (
                <Animated.View
                  key={slide.id}
                  layout={FadeIn.duration(300)}
                  style={{
                    width: i === index ? 30 : 8,
                    height: 8,
                    borderRadius: 20,
                    backgroundColor:
                      i === index
                        ? Colors.primary
                        : Colors.silver,
                  }}
                />
              ))}
            </View>
          </View>

          {/* ANIMATED PROGRESS BAR */}
          <View className="mb-5 h-1 overflow-hidden rounded-full bg-silver/30">
            <Animated.View
              style={[
                {
                  height: "100%",
                  backgroundColor: Colors.primary,
                  borderRadius: 20,
                },
                progressStyle,
              ]}
            />
          </View>

          <Button
            title={isLast ? "Get started" : "Continue"}
            loading={finishing}
            onPress={goNext}
          />

          <AppText
            tone="muted"
            className="mt-4 text-center text-xs"
          >
            A better connection between home and school.
          </AppText>
        </Animated.View>
      </View>
    </Screen>
  );
}
