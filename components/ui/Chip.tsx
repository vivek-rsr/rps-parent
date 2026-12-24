import { Pressable } from "react-native";
import AppText from "./AppText";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`rounded-full px-4 py-2 ${
        selected ? "bg-primary" : "border border-line bg-surface"
      }`}
    >
      <AppText
        variant="caption"
        tone={selected ? "inverse" : "default"}
        className="font-semibold"
      >
        {label}
      </AppText>
    </Pressable>
  );
}