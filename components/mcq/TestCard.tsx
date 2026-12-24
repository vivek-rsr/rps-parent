import { AppText, Card, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { McqTest } from "@/types/mcq";
import { formatDate } from "@/utils/format";
import { formatDuration } from "@/utils/mcq";
import { Text, View } from "react-native";

function statusOf(test: McqTest): { label: string; bg: string; fg: string; action: string } {
  if (test.isSubmitted) {
    return { label: "Completed", bg: Colors.primarySoft, fg: Colors.primaryDark, action: "View result" };
  }
  if (test.status === "live") {
    return { label: "Live", bg: Colors.primary, fg: "#FFFFFF", action: "Start test" };
  }
  if (test.status === "ended") {
    return { label: "Ended", bg: Colors.border, fg: Colors.textMuted, action: "Not attempted" };
  }
  return { label: "Upcoming", bg: Colors.warningSoft, fg: Colors.warningDark, action: "Starts later" };
}

type Props = {
  test: McqTest;
  onPress: (test: McqTest) => void;
};

export default function TestCard({ test, onPress }: Props) {
  const status = statusOf(test);

  return (
    <Card
      onPress={() => onPress(test)}
      accessibilityLabel={`${test.title}, ${status.label}`}
      className="mb-3"
    >
      <View className="mb-2 flex-row items-center justify-between">
        <View
          style={{ backgroundColor: status.bg }}
          className="rounded-full px-3 py-1"
        >
          <Text style={{ color: status.fg, fontSize: 12, fontWeight: "700" }}>
            {status.label}
          </Text>
        </View>
        <Icon name="chevron-right" size={22} color={Colors.silver} />
      </View>

      <AppText variant="bodyBold" numberOfLines={2}>
        {test.title}
      </AppText>
      {test.subject ? (
        <AppText variant="caption" tone="muted">
          {test.subject}
        </AppText>
      ) : null}

      <View className="mt-3 gap-1">
        <View className="flex-row items-center">
          <Icon name="calendar-outline" size={14} color={Colors.textMuted} />
          <AppText variant="caption" tone="muted" className="ml-1.5">
            {test.testDate ? formatDate(test.testDate) : "Date not specified"}
          </AppText>
        </View>
        <View className="flex-row items-center">
          <Icon name="timer-outline" size={14} color={Colors.textMuted} />
          <AppText variant="caption" tone="muted" className="ml-1.5">
            {test.totalQuestions} questions · {formatDuration(test.duration)}
          </AppText>
        </View>
      </View>

      <AppText variant="caption" tone="primary" className="mt-3 font-semibold">
        {status.action}
      </AppText>
    </Card>
  );
}