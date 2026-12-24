import { Colors } from "@/constants/theme";
import type { HomeworkStatus } from "@/types/homework";
import { Text, View } from "react-native";

// "Past due" is grey, not red: the server does not say whether a child has
// done the homework, so the app must not suggest they have not.
const STYLES: Record<HomeworkStatus, { bg: string; fg: string }> = {
  Upcoming: { bg: Colors.warningSoft, fg: Colors.warningDark },
  "Past due": { bg: Colors.border, fg: "#555B61" },
  "No due date": { bg: Colors.primarySoft, fg: Colors.primaryDark },
};

type Props = {
  status: HomeworkStatus;
  label?: string;
};

export default function StatusPill({ status, label }: Props) {
  const style = STYLES[status];

  return (
    <View
      style={{ backgroundColor: style.bg }}
      className="self-start rounded-full px-3 py-1"
    >
      <Text
        maxFontSizeMultiplier={1.4}
        style={{ color: style.fg, fontSize: 12, fontWeight: "700" }}
      >
        {label ?? status}
      </Text>
    </View>
  );
}