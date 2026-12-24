
import AppText from "@/components/ui/AppText";
import { Colors } from "@/constants/theme";
import { useRef, useState } from "react";
import {
  Pressable,
  TextInput,
  View,
} from "react-native";

type Props = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  editable?: boolean;
  autoFocus?: boolean;
  onFocus?: (input: TextInput | null) => void;
};

export default function OtpInput({
  value,
  onChange,
  length = 6,
  error = false,
  editable = true,
  autoFocus = true,
  onFocus,
}: Props) {
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);

  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessible={false}
    >
      <View className="relative">
        <View className="flex-row justify-between gap-2">
          {Array.from({ length }, (_, i) => {
            const isActive = focused && i === activeIndex;
            const hasValue = !!value[i];

            const borderColor = error
              ? Colors.danger
              : isActive
                ? Colors.primary
                : hasValue
                  ? Colors.primary
                  : Colors.border;

            const backgroundColor = error
              ? "#FFF7F7"
              : isActive
                ? Colors.primarySoft
                : hasValue
                  ? "#F8FCFA"
                  : Colors.surface;

            return (
              <View
                key={i}
                className="h-[58px] flex-1 items-center justify-center rounded-2xl border"
                style={{
                  borderColor,
                  backgroundColor,
                  borderWidth: isActive ? 1.8 : 1,
                }}
              >
                {hasValue ? (
                  <AppText
                    variant="h2"
                    className="font-bold"
                    style={{
                      color: error ? Colors.danger : Colors.text,
                    }}
                  >
                    {value[i]}
                  </AppText>
                ) : isActive ? (
                  <View className="h-6 w-0.5 rounded-full bg-primary" />
                ) : (
                  <View className="h-1.5 w-1.5 rounded-full bg-silver/60" />
                )}
              </View>
            );
          })}
        </View>

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={(text) =>
            onChange(text.replace(/\D/g, "").slice(0, length))
          }
          keyboardType="number-pad"
          maxLength={length}
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          autoFocus={autoFocus}
          editable={editable}
          caretHidden
          accessibilityLabel="One-time password"
          onFocus={() => {
            setFocused(true);
            onFocus?.(inputRef.current);
          }}
          onBlur={() => setFocused(false)}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0,
          }}
        />
      </View>
    </Pressable>
  );
}
