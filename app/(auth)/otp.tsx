
import OtpInput from "@/components/auth/OtpInput";
import { AppText, Button, Header, Screen } from "@/components/ui";
import ApiService from "@/services/ApiService";
import { ApiError, getErrorMessage } from "@/utils/errors";
import { continueAfterLogin } from "@/utils/postLogin";
import { setPendingLogin } from "@/utils/pendingLogin";
import type { VerifyOtpData } from "@/types/auth";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import { useEffect, useRef, useState } from "react";
import {
  findNodeHandle,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { saveSelectedStudent } from "@/utils/session";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 90;

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function OtpScreen() {
  const { mobile } = useLocalSearchParams<{ mobile: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const scrollRef = useRef<ScrollView>(null);
  const focusedInputRef = useRef<TextInput | null>(null);

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) return;

    const id = setTimeout(() => {
      setSeconds((s) => s - 1);
    }, 1000);

    return () => clearTimeout(id);
  }, [seconds]);

  // Keep the OTP input visible whenever the keyboard opens.
  useEffect(() => {
    const scrollToOtp = () => {
      const inputNode = findNodeHandle(focusedInputRef.current);

      if (inputNode == null) return;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const responder = scrollRef.current?.getScrollResponder() as
            | {
                scrollResponderScrollNativeHandleToKeyboard?: (
                  nodeHandle: number,
                  additionalOffset: number,
                  preventNegativeScrollOffset: boolean
                ) => void;
              }
            | undefined;

          responder?.scrollResponderScrollNativeHandleToKeyboard?.(
            inputNode,
            100,
            true
          );
        });
      });
    };

    const showListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      scrollToOtp
    );

    const hideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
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

  if (!mobile) return <Redirect href="/login" />;

  const routeAfterVerify = async (data: VerifyOtpData) => {
    if (data.isAdmin) {
      throw new ApiError(
        "This number cannot be used in the parent app."
      );
    }

    if (data.access_token && data.refresh_token) {
      await ApiService.setAuthTokens(
        data.access_token,
        data.refresh_token
      );

      if (data.student) {
        await saveSelectedStudent(data.student);
      }

      await continueAfterLogin(router, mobile);
      return;
    }

    if (data.needsRegistration) {
      router.replace("/not-registered");
      return;
    }

    if (data.needsStudentSelection && data.tempToken) {
      setPendingLogin({
        tempToken: data.tempToken,
        students: data.students ?? [],
        mobile,
      });

      router.replace("/student-selection");
      return;
    }

    throw new ApiError("Unexpected response. Please try again.");
  };

  const handleVerify = async (code: string) => {
    if (loading) return;

    setLoading(true);
    setError(undefined);

    try {
      const data = await ApiService.verifyOTP(mobile, code);
      await routeAfterVerify(data);
    } catch (e) {
      setError(
        getErrorMessage(e, "Invalid OTP. Please try again.")
      );
      setOtp("");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (value: string) => {
    setOtp(value);
    setError(undefined);

    if (value.length === OTP_LENGTH) {
      void handleVerify(value);
    }
  };

  const handleResend = async () => {
    if (resending) return;

    setResending(true);
    setError(undefined);

    try {
      await ApiService.sendOTP(mobile);
      setOtp("");
      setSeconds(RESEND_SECONDS);
    } catch (e) {
      setError(
        getErrorMessage(
          e,
          "Could not resend OTP. Please try again."
        )
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={false}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: Math.max(insets.bottom + 40, 320),
          }}
        >
          <Header title="Verify OTP" />

          {/* LOTTIE ANIMATION */}
          <View className="mt-2 items-center">
            <LottieView
              source={require("@/assets/animations/otp.json")}
              autoPlay
              loop
              style={{
                width: 150,
                height: 135,
              }}
            />
          </View>

          {/* INTRO */}
          <View className="mt-3">
            <View className="mb-7">
              <AppText
                variant="h2"
                className="text-[#292D32]"
              >
                Verify your number
              </AppText>

              <AppText
                tone="muted"
                className="mt-2 leading-6"
              >
                Enter the 6-digit verification code sent to
                your registered mobile number.
              </AppText>
            </View>

            {/* OTP CARD */}
            <View className="rounded-3xl border border-[#E4E6E7] bg-white p-5">
              <View className="mb-6">
                <AppText
                  variant="caption"
                  className="font-semibold tracking-wide text-[#6B7075]"
                >
                  VERIFICATION CODE
                </AppText>

                <AppText className="mt-2 text-base font-semibold text-[#292D32]">
                  +91 {mobile}
                </AppText>

                <AppText
                  tone="muted"
                  className="mt-1 text-sm"
                >
                  Sent via WhatsApp and SMS
                </AppText>
              </View>

              {/* ACTUAL OTP INPUT */}
              <View className="mb-5">
                <OtpInput
                  value={otp}
                  onChange={handleChange}
                  error={!!error}
                  editable={!loading}
                  autoFocus
                  onFocus={(input) => {
                    focusedInputRef.current = input;
                  }}
                />
              </View>

              {error ? (
                <View className="mb-5 rounded-xl border border-[#FBE9E9] bg-[#FBE9E9] px-3 py-3">
                  <AppText
                    tone="danger"
                    className="text-center text-sm"
                  >
                    {error}
                  </AppText>
                </View>
              ) : null}

              <Button
                title="Verify & Continue"
                loading={loading}
                disabled={otp.length !== OTP_LENGTH}
                onPress={() => handleVerify(otp)}
              />

              {/* RESEND OTP */}
              <View className="mt-6 items-center">
                {seconds > 0 ? (
                  <View className="flex-row items-center">
                    <AppText
                      tone="muted"
                      className="text-sm"
                    >
                      Didn't receive the code? Resend in{" "}
                    </AppText>

                    <AppText className="text-sm font-semibold text-[#168E6A]">
                      {formatTime(seconds)}
                    </AppText>
                  </View>
                ) : (
                  <>
                    <AppText
                      tone="muted"
                      className="mb-2 text-sm"
                    >
                      Didn't receive the code?
                    </AppText>

                    <Button
                      title="Resend OTP"
                      variant="ghost"
                      loading={resending}
                      onPress={handleResend}
                    />
                  </>
                )}
              </View>
            </View>

            {/* CHANGE NUMBER */}
            <View className="mt-6 items-center">
              <Button
                title="Change mobile number"
                variant="ghost"
                className="mt-1"
                disabled={loading}
                onPress={() => router.back()}
              />
            </View>

            {/* FOOTER */}
            <View className="mt-8 items-center px-5">
              <View className="mb-3 h-1 w-10 rounded-full bg-[#FBB03B]" />

              <AppText
                tone="muted"
                className="text-center text-xs leading-5"
              >
                Your account security matters. Never share
                your verification code with anyone.
              </AppText>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
  