import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { Pressable, Text, View } from "react-native";

export type OptionState = "idle" | "selected" | "correct" | "wrong" | "missed";

const BOX: Record<OptionState, string> = {
  idle: "border-line bg-surface",
  selected: "border-primary bg-primary-soft",
  correct: "border-primary bg-primary-soft",
  wrong: "border-danger bg-danger-soft",
  missed: "border-primary bg-surface",
};

const BADGE: Record<OptionState, { bg: string; fg: string }> = {
  idle: { bg: Colors.border, fg: Colors.text },
  selected: { bg: Colors.primary, fg: "#FFFFFF" },
  correct: { bg: Colors.primary, fg: "#FFFFFF" },
  wrong: { bg: Colors.danger, fg: "#FFFFFF" },
  missed: { bg: Colors.primarySoft, fg: Colors.primaryDark },
};

type Props = {
  label: string; // "A" to "D"
  text: string;
  state: OptionState;
  onPress?: () => void;
};

export default function OptionButton({ label, text, state, onPress }: Props) {
  const badge = BADGE[state];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "radio" : "text"}
      accessibilityState={{ selected: state === "selected" }}
      accessibilityLabel={`Option ${label}: ${text}`}
      className={`flex-row items-center rounded-2xl border-2 px-3 py-3 ${BOX[state]} ${
        onPress ? "active:opacity-80" : ""
      }`}
    >
      <View
        style={{ backgroundColor: badge.bg }}
        className="mr-3 h-9 w-9 items-center justify-center rounded-full"
      >
        <Text style={{ color: badge.fg, fontWeight: "700", fontSize: 15 }}>{label}</Text>
      </View>

      <AppText className="flex-1">{text}</AppText>

      {state === "correct" ? (
        <Icon name="check-circle" size={22} color={Colors.primary} />
      ) : state === "wrong" ? (
        <Icon name="close-circle" size={22} color={Colors.danger} />
      ) : null}
    </Pressable>
  );
}