
import { View } from "react-native";

type Props = {
  value: number; // 0 to 100
  tone: "success" | "warning" | "danger";
  className?: string;
};

const FILL = {
  success: "bg-primary",
  warning: "bg-accent",
  danger: "bg-danger",
} as const;

export default function ProgressBar({
  value,
  tone,
  className = "",
}: Props) {
  const percent = Math.max(0, Math.min(100, value));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(percent),
      }}
      className={`h-3 overflow-hidden rounded-full bg-[#F1EAE0] ${className}`}
    >
      <View
        className={`h-full rounded-full ${FILL[tone]}`}
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
