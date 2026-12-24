
import AttachmentPreview from "@/components/homework/AttachmentPreview";
import StatusPill from "@/components/homework/StatusPill";
import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { Homework, HomeworkAttachment } from "@/types/homework";
import { formatDate } from "@/utils/format";
import { getDueLabel, getHomeworkStatus } from "@/utils/homework";
import { Pressable, View } from "react-native";

type Props = {
  homework: Homework;
  todayKey: string;
  showPreview: boolean;
  onPress: (homework: Homework) => void;
  onOpenAttachment: (
    homework: Homework,
    attachment: HomeworkAttachment
  ) => void;
};

function getSubjectColor(subject: string) {
  const value = subject.toLowerCase();

  if (value.includes("math")) {
    return { bg: "#EEF0FF", text: "#5965C9" };
  }
  if (value.includes("science") || value.includes("physics")) {
    return { bg: "#E6F5EC", text: "#248452" };
  }
  if (value.includes("computer") || value.includes("ai")) {
    return { bg: "#EDEBFF", text: "#7355BD" };
  }
  if (value.includes("english")) {
    return { bg: "#FFF0E6", text: "#C8753A" };
  }
  if (value.includes("history") || value.includes("social")) {
    return { bg: "#FCEAF0", text: "#B84E76" };
  }

  return { bg: "#E3F4EE", text: Colors.primary };
}

function DetailItem({
  icon,
  label,
}: {
  icon: string;
  label: string;
}) {
  return (
    <View className="flex-row items-center">
      <Icon name={icon as any} size={14} color={Colors.textMuted} />
      <AppText
        variant="caption"
        tone="muted"
        className="ml-1.5"
        numberOfLines={1}
      >
        {label}
      </AppText>
    </View>
  );
}

export default function HomeworkCard({
  homework,
  todayKey,
  showPreview,
  onPress,
  onOpenAttachment,
}: Props) {
  const status = getHomeworkStatus(homework, todayKey);
  const dueLabel = getDueLabel(homework, todayKey);
  const subjectColor = getSubjectColor(homework.subject);

  const first = homework.attachments[0];
  const extra = homework.attachments.length - 1;

  return (
    <Pressable
      onPress={() => onPress(homework)}
      accessibilityRole="button"
      accessibilityLabel={`${homework.subject}: ${homework.title}. ${dueLabel}`}
      className="mb-4 overflow-hidden rounded-3xl border border-line bg-surface active:opacity-90"
    >
      {/* Subject accent */}
      <View
        className="h-1.5"
        style={{ backgroundColor: subjectColor.text }}
      />

      <View className="p-4">
        {/* Subject and status */}
        <View className="mb-3 flex-row items-center justify-between">
          <View
            className="rounded-full px-3 py-1.5"
            style={{ backgroundColor: subjectColor.bg }}
          >
            <AppText
              variant="caption"
              className="font-bold"
              style={{ color: subjectColor.text }}
            >
              {homework.subject}
            </AppText>
          </View>

          <StatusPill status={status} label={dueLabel} />
        </View>

        {/* Title and teacher */}
        <View className="flex-row items-start">
          <View className="flex-1 pr-2">
            <AppText variant="bodyBold" numberOfLines={2}>
              {homework.title}
            </AppText>

            {homework.teacher ? (
              <View className="mt-1.5 flex-row items-center">
                <Icon
                  name="account-outline"
                  size={14}
                  color={Colors.textMuted}
                />
                <AppText
                  variant="caption"
                  tone="muted"
                  className="ml-1.5"
                  numberOfLines={1}
                >
                  {homework.teacher}
                </AppText>
              </View>
            ) : null}
          </View>

          <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-soft">
            <Icon
              name="arrow-up-right"
              size={18}
              color={Colors.primary}
            />
          </View>
        </View>

        {/* Description */}
        {homework.description ? (
          <AppText
            variant="caption"
            tone="muted"
            className="mt-3"
            numberOfLines={2}
          >
            {homework.description}
          </AppText>
        ) : null}

        {/* Additional information */}
        {homework.group || homework.lectureNo || homework.isEngagement ? (
          <View className="mt-3 flex-row flex-wrap gap-2">
            {homework.group ? (
              <View className="rounded-lg bg-line px-2.5 py-1.5">
                <AppText variant="caption">
                  {homework.group}
                </AppText>
              </View>
            ) : null}

            {homework.lectureNo ? (
              <View className="rounded-lg bg-line px-2.5 py-1.5">
                <AppText variant="caption">
                  Lecture {homework.lectureNo}
                </AppText>
              </View>
            ) : null}

            {homework.isEngagement ? (
              <View className="rounded-lg bg-accent-soft px-2.5 py-1.5">
                <AppText variant="caption">
                  Substitute lecture
                </AppText>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Attachment */}
        {first ? (
          <View className="mt-4 rounded-2xl border border-line bg-background p-2.5">
            <AttachmentPreview
              attachment={first}
              showPreview={showPreview}
              onPress={() => onOpenAttachment(homework, first)}
            />

            {extra > 0 ? (
              <AppText
                variant="caption"
                tone="primary"
                className="mt-2 font-semibold"
              >
                +{extra} more attachment{extra === 1 ? "" : "s"}
              </AppText>
            ) : null}
          </View>
        ) : null}

        {/* Dates */}
        <View className="mt-4 flex-row items-center justify-between border-t border-line pt-3">
          <View className="flex-1">
            <DetailItem
              icon="calendar-clock"
              label={
                homework.dueDate
                  ? `Due ${formatDate(homework.dueDate)}`
                  : "No due date"
              }
            />
          </View>

          <View className="flex-1 items-end">
            <DetailItem
              icon="calendar-outline"
              label={`Given ${formatDate(homework.assignedDate)}`}
            />
          </View>
        </View>
      </View>
    </Pressable>
  );
}
