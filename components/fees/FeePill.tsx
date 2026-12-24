import { Colors } from "@/constants/theme";
import type { InstallmentStatus } from "@/types/fees";
import { StyleSheet, Text, View } from "react-native";

const STYLES: Record<
  InstallmentStatus,
  { bg: string; fg: string; dot: string; border: string }
> = {
  Paid: {
    bg: Colors.successSoft,
    fg: Colors.primaryDark,
    dot: "#10B981",
    border: "rgba(16,185,129,0.28)",
  },
  Due: {
    bg: Colors.warningSoft,
    fg: Colors.warningDark,
    dot: "#F59E0B",
    border: "rgba(245,158,11,0.32)",
  },
  Overdue: {
    bg: Colors.dangerSoft,
    fg: "#B02A2A",
    dot: "#EF4444",
    border: "rgba(239,68,68,0.32)",
  },
};

export default function FeePill({ status }: { status: InstallmentStatus }) {
  const style = STYLES[status];

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: style.bg, borderColor: style.border },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: style.dot }]} />
      <Text
        maxFontSizeMultiplier={1.4}
        style={[styles.label, { color: style.fg }]}
      >
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 11.5,
    fontWeight: "700",
    letterSpacing: 0.1,
  },
});