
import { AppText, Button, Input } from "@/components/ui";
import { Colors } from "@/constants/theme";
import ApiService from "@/services/ApiService";
import { CONFIG } from "@/utils/config";
import { getErrorMessage } from "@/utils/errors";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import {
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LoginScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const scrollRef = useRef<ScrollView>(null);
    const formRef = useRef<View>(null);
    const scrollOffset = useRef(0);

    const [mobile, setMobile] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | undefined>();
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    // Keep the complete login form visible above the keyboard
    useEffect(() => {
        const showListener = Keyboard.addListener(
            "keyboardDidShow",
            (event) => {
                const keyboardTop = event.endCoordinates.screenY;

                setKeyboardHeight(event.endCoordinates.height);

                // Allow the keyboard resize and content layout to finish
                requestAnimationFrame(() => {
                    formRef.current?.measureInWindow(
                        (_x, formY, _width, formHeight) => {
                            const formBottom = formY + formHeight;
                            const availableBottom = keyboardTop - 20;

                            const requiredScroll = Math.max(
                                0,
                                formBottom - availableBottom
                            );

                            if (requiredScroll > 0) {
                                scrollRef.current?.scrollTo({
                                    y: scrollOffset.current + requiredScroll,
                                    animated: true,
                                });
                            }
                        }
                    );
                });
            }
        );

        const hideListener = Keyboard.addListener(
            "keyboardDidHide",
            () => {
                setKeyboardHeight(0);
                scrollOffset.current = 0;

                scrollRef.current?.scrollTo({
                    y: 0,
                    animated: true,
                });
            }
        );

        return () => {
            showListener.remove();
            hideListener.remove();
        };
    }, []);

    const handleChange = (text: string) => {
        setMobile(text.replace(/\D/g, "").slice(0, 10));
        setError(undefined);
    };

    const handleSendOtp = async () => {
        if (mobile.length !== 10) {
            setError("Enter a valid 10-digit mobile number");
            return;
        }

        setLoading(true);
        setError(undefined);

        try {
            await ApiService.sendOTP(mobile);

            router.push({
                pathname: "/otp",
                params: { mobile },
            });
        } catch (e) {
            setError(
                getErrorMessage(e, "Could not send OTP. Please try again.")
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View
            className="flex-1"
            style={{ backgroundColor: Colors.background }}
        >
            <StatusBar style="light" />

            <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={0}
            >
                <ScrollView
                    ref={scrollRef}
                    className="flex-1"
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingBottom:
                            insets.bottom + 30 + keyboardHeight,
                    }}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                    scrollEventThrottle={16}
                    onScroll={(event) => {
                        scrollOffset.current =
                            event.nativeEvent.contentOffset.y;
                    }}
                >
                    {/* HEADER */}
                    <View
                        className="relative items-center overflow-hidden px-6"
                        style={{
                            backgroundColor: Colors.primary,
                            paddingTop: insets.top + 28,
                            paddingBottom: 48,
                        }}
                    >
                        {/* Decorative Background */}
                        <View
                            className="absolute -right-20 -top-16 h-64 w-64 rounded-full"
                            style={{
                                backgroundColor: "rgba(255,255,255,0.045)",
                            }}
                        />

                        <View
                            className="absolute -left-24 bottom-0 h-48 w-48 rounded-full"
                            style={{
                                backgroundColor: "rgba(255,255,255,0.035)",
                            }}
                        />

                        {/* IMAGE LOGO */}
                        <View
                            className="mb-5 h-24 w-24 items-center justify-center rounded-[26px] bg-white p-3"
                            style={{
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 8 },
                                shadowOpacity: 0.13,
                                shadowRadius: 14,
                                elevation: 8,
                            }}
                        >
                            <Image
                                source={require("@/assets/images/LOGO.png")}
                                resizeMode="contain"
                                className="h-full w-full"
                            />
                        </View>

                        <View
                            className="mb-3 h-1 w-9 rounded-full"
                            style={{ backgroundColor: Colors.accent }}
                        />

                        {/* BRANDING */}
                        <AppText
                            variant="h1"
                            tone="inverse"
                            className="text-center tracking-wide"
                        >
                            Parent Portal
                        </AppText>

                        <AppText
                            tone="inverse"
                            className="mt-2 text-center text-sm opacity-80"
                        >
                            Your child's education, always within reach.
                        </AppText>

                        <View className="mt-5 flex-row items-center">
                            <View
                                className="h-px w-7"
                                style={{
                                    backgroundColor: "rgba(255,255,255,0.4)",
                                }}
                            />

                            <AppText
                                className="mx-3 text-[9px] font-semibold tracking-[2.5px]"
                                style={{ color: Colors.accent }}
                            >
                                CONNECT • CARE • GROW
                            </AppText>

                            <View
                                className="h-px w-7"
                                style={{
                                    backgroundColor: "rgba(255,255,255,0.4)",
                                }}
                            />
                        </View>
                    </View>

                    {/* LOGIN SECTION */}
                    <View
                        className="flex-1 rounded-t-[32px] bg-background px-6 pt-7"
                        style={{
                            marginTop: -24,
                            paddingBottom: 28,
                            minHeight: 420,
                        }}
                    >
                        {/* TOP INDICATOR */}
                        <View className="mb-6 items-center">
                            <View
                                className="h-1 w-11 rounded-full"
                                style={{ backgroundColor: Colors.silver }}
                            />
                        </View>

                        {/* HEADING */}
                        <View className="mb-6">
                            <AppText
                                variant="h2"
                                className="text-[26px] font-bold"
                                style={{ color: Colors.text }}
                            >
                                Welcome Back
                            </AppText>

                            <AppText
                                tone="muted"
                                className="mt-2 text-sm leading-6"
                            >
                                Sign in to stay updated with your child's academic journey.
                            </AppText>
                        </View>

                        {/* LOGIN CARD */}
                        <View
                            className="rounded-[22px] bg-white p-5"
                            style={{
                                shadowColor: Colors.text,
                                shadowOffset: { width: 0, height: 5 },
                                shadowOpacity: 0.045,
                                shadowRadius: 14,
                                elevation: 3,
                                borderWidth: 1,
                                borderColor: Colors.border,
                            }}
                        >
                            {/* INPUT AND BUTTON */}
                            <View ref={formRef} collapsable={false}>
                                <Input
                                    label="Registered mobile number"
                                    prefix="+91"
                                    placeholder="Enter 10-digit number"
                                    keyboardType="number-pad"
                                    maxLength={10}
                                    autoFocus
                                    autoComplete="tel"
                                    textContentType="telephoneNumber"
                                    returnKeyType="done"
                                    value={mobile}
                                    onChangeText={handleChange}
                                    onSubmitEditing={handleSendOtp}
                                    error={error}
                                />

                                <Button
                                    title="Continue with OTP"
                                    className="mt-6"
                                    loading={loading}
                                    disabled={mobile.length !== 10}
                                    onPress={handleSendOtp}
                                />

                                <View className="mt-4 items-center">
                                    <AppText
                                        tone="muted"
                                        className="text-[11px]"
                                    >
                                        Your information is safe and secure
                                    </AppText>
                                </View>
                            </View>
                        </View>

                        {/* TERMS */}
                        <AppText
                            variant="caption"
                            tone="muted"
                            className="mt-6 text-center leading-5"
                        >
                            By continuing, you agree to our{" "}
                            <AppText
                                variant="caption"
                                tone="primary"
                                className="font-semibold underline"
                                onPress={() =>
                                    WebBrowser.openBrowserAsync(
                                        CONFIG.TERMS_AND_CONDITIONS
                                    )
                                }
                            >
                                Terms & Conditions
                            </AppText>
                        </AppText>

                        {/* FOOTER */}
                        <View className="mt-auto items-center pt-8">
                            <View
                                className="mb-3 h-px w-12"
                                style={{ backgroundColor: Colors.border }}
                            />

                      
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
