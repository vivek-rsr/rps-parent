import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

type Props = {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  className?: string;
};

export default function Card({
  children,
  onPress,
  accessibilityLabel,
  className = "",
}: Props) {
  const base = `rounded-2xl border border-line bg-surface p-4 ${className}`;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        className={`${base} active:opacity-80`}
      >
        {children}
      </Pressable>
    );
  }

  return <View className={base}>{children}</View>;
}