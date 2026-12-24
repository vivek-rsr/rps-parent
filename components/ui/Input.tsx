import { Colors } from "@/constants/theme";
import { forwardRef, useState } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import AppText from "./AppText";
import Icon, { type IconName } from "./Icon";

type Props = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: IconName;
  prefix?: string;
  containerClassName?: string;
};

const Input = forwardRef<TextInput, Props>(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    prefix,
    containerClassName = "",
    editable = true,
    onFocus,
    onBlur,
    ...rest
  },
  ref
) {
  const [focused, setFocused] = useState(false);

  const borderClass = error
    ? "border-danger"
    : focused
    ? "border-primary"
    : "border-line";

  return (
    <View className={containerClassName}>
      {label ? (
        <AppText variant="caption" className="mb-1 font-semibold">
          {label}
        </AppText>
      ) : null}

      <View
        className={`h-12 flex-row items-center rounded-xl border bg-surface px-3 ${borderClass} ${
          editable ? "" : "opacity-60"
        }`}
      >
        {leftIcon ? (
          <View className="mr-2">
            <Icon name={leftIcon} size={20} color={Colors.textMuted} />
          </View>
        ) : null}

        {prefix ? (
          <AppText
            variant="bodyBold"
            className="mr-3 border-r border-line pr-3"
          >
            {prefix}
          </AppText>
        ) : null}

        <TextInput
          ref={ref}
          editable={editable}
          placeholderTextColor={Colors.textMuted}
          maxFontSizeMultiplier={1.4}
          accessibilityLabel={label}
          className="flex-1 text-base text-ink"
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
      </View>

      {error ? (
        <AppText variant="caption" tone="danger" className="mt-1">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="muted" className="mt-1">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

export default Input;