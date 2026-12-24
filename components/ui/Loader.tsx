
import { useEffect, useRef } from "react";
import {
    Animated,
    Easing,
    View,
} from "react-native";

import { Colors } from "@/constants/theme";
import AppText from "./AppText";

type Props = {
    message?: string;
    fullScreen?: boolean;
};

const SQUARE_SIZE = 26;
const OFFSET = 30;
const DURATION = 2400;

const animationsData = [
    {
        times: [0, 8.333, 100],
        positions: [
            [0, 0],
            [0, 1],
            [0, 1],
        ],
    },
    {
        times: [0, 8.333, 16.67, 25, 83.33, 91.67, 100],
        positions: [
            [0, 1],
            [0, 2],
            [1, 2],
            [1, 1],
            [1, 1],
            [1, 0],
            [0, 0],
        ],
    },
    {
        times: [0, 16.67, 25, 33.33, 41.67, 66.67, 75, 83.33, 91.67, 100],
        positions: [
            [1, 1],
            [1, 1],
            [1, 0],
            [2, 0],
            [2, 1],
            [2, 1],
            [2, 2],
            [1, 2],
            [1, 1],
            [1, 1],
        ],
    },
    {
        times: [0, 33.33, 41.67, 50, 58.33, 100],
        positions: [
            [2, 1],
            [2, 1],
            [2, 2],
            [3, 2],
            [3, 1],
            [3, 1],
        ],
    },
    {
        times: [0, 50, 58.33, 66.67, 75, 100],
        positions: [
            [3, 1],
            [3, 1],
            [3, 0],
            [2, 0],
            [2, 1],
            [2, 1],
        ],
    },
];

export default function Loader({
    message,
    fullScreen = true,
}: Props) {
    const progress = useRef(
        animationsData.map(() => new Animated.Value(0))
    ).current;

    useEffect(() => {
        const loops = progress.map((value) =>
            Animated.loop(
                Animated.timing(value, {
                    toValue: 1,
                    duration: DURATION,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            )
        );

        loops.forEach((loop) => loop.start());

        return () => {
            loops.forEach((loop) => loop.stop());
        };
    }, [progress]);

    return (
        <View
            accessibilityRole="progressbar"
            accessibilityLabel={message ?? "Loading"}
            className={`items-center justify-center ${
                fullScreen ? "flex-1 bg-background" : "py-8"
            }`}
        >
            <View
                style={{
                    width: 120,
                    height: 90,
                    marginTop: 10,
                    marginBottom: 30,
                    position: "relative",
                }}
            >
                {animationsData.map((item, index) => {
                    const animation = progress[index];

                    const inputRange = item.times.map(
                        (time) => time / 100
                    );

                    const translateX = animation.interpolate({
                        inputRange,
                        outputRange: item.positions.map(
                            (position) => position[0] * OFFSET
                        ),
                        extrapolate: "clamp",
                    });

                    const translateY = animation.interpolate({
                        inputRange,
                        outputRange: item.positions.map(
                            (position) => position[1] * OFFSET
                        ),
                        extrapolate: "clamp",
                    });

                    const opacity = animation.interpolate({
                        inputRange: [0, 0.04, 0.1, 1],
                        outputRange: [
                            index === 0 ? 1 : 0.25,
                            1,
                            1,
                            1,
                        ],
                        extrapolate: "clamp",
                    });

                    return (
                        <Animated.View
                            key={index}
                            style={{
                                position: "absolute",
                                width: SQUARE_SIZE,
                                height: SQUARE_SIZE,
                                borderRadius: 2,
                                backgroundColor: Colors.primary,
                                opacity,
                                transform: [
                                    { translateX },
                                    { translateY },
                                ],
                            }}
                        />
                    );
                })}
            </View>

            {message ? (
                <AppText
                    variant="caption"
                    tone="muted"
                    className="mt-3"
                >
                    {message}
                </AppText>
            ) : null}
        </View>
    );
}
