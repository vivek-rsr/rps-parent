import { Colors } from "@/constants/theme";
import { ActivityIndicator, Pressable, View } from "react-native";
import AppText from "./AppText";
import Icon, { type IconName } from "./Icon";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "md" | "sm";
type Tone = "default" | "primary" | "inverse";

const containerStyles: Record<Variant, string> = {
  primary: "bg-primary",
  secondary: "bg-primary-soft",
  outline: "bg-surface border border-line",
  ghost: "bg-transparent",
  danger: "bg-danger",
};

const labelTone: Record<Variant, Tone> = {
  primary: "inverse",
  secondary: "primary",
  outline: "default",
  ghost: "primary",
  danger: "inverse",
};

const contentColor: Record<Variant, string> = {
  primary: "#FFFFFF",
  secondary: Colors.primaryDark,
  outline: Colors.text,
  ghost: Colors.primaryDark,
  danger: "#FFFFFF",
};

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  fullWidth?: boolean;
  className?: string;
};

export default function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon,
  fullWidth = true,
  className = "",
}: Props) {
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      className={`flex-row items-center justify-center rounded-xl ${
        size === "md" ? "h-12 px-5" : "h-9 px-3"
      } ${containerStyles[variant]} ${fullWidth ? "w-full" : "self-start"} ${
        inactive ? "opacity-50" : "active:opacity-80"
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={contentColor[variant]} />
      ) : (
        <>
          {icon ? (
            <View className="mr-2">
              <Icon name={icon} size={20} color={contentColor[variant]} />
            </View>
          ) : null}
          <AppText variant="bodyBold" tone={labelTone[variant]}>
            {title}
          </AppText>
        </>
      )}
    </Pressable>
  );
}