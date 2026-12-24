import AttachmentPreview from "@/components/homework/AttachmentPreview";
import SampleNotice from "@/components/homework/SampleNotice";
import StatusPill from "@/components/homework/StatusPill";
import SubjectTag from "@/components/homework/SubjectTag";
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  Icon,
  Loader,
  Screen,
  type IconName,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useApiData } from "@/hooks/use-api-data";
import { useOpenAttachment } from "@/hooks/use-open-attachment";
import { useShareFile } from "@/hooks/use-share-file";
import { HOMEWORK_IS_SAMPLE, getHomeworkById } from "@/services/HomeworkService";
import type { Homework } from "@/types/homework";
import { toDateKey } from "@/utils/calendar";
import { formatDate } from "@/utils/format";
import {
  getDueLabel,
  getHomeworkStatus,
  getLectureLabel,
} from "@/utils/homework";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useCallback } from "react";
import { View } from "react-native";

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-center py-2.5">
      <Icon name={icon} size={20} color={Colors.textMuted} />
      <AppText tone="muted" className="ml-3 flex-1">
        {label}
      </AppText>
      <AppText variant="bodyBold" className="max-w-[60%] text-right">
        {value}
      </AppText>
    </View>
  );
}

export default function HomeworkDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const openAttachment = useOpenAttachment();
  const { shareFile, sharing } = useShareFile();

  const homeworkId = Number(id);
  const fetchOne = useCallback(() => getHomeworkById(homeworkId), [homeworkId]);
  const { data: homework, loading, error, retry } = useApiData<Homework | null>(
    fetchOne,
    "Could not load this homework. Please try again."
  );

  if (!Number.isFinite(homeworkId)) return <Redirect href="/homework" />;

  if (loading) {
    return (
      <Screen>
        <Header title="Homework" />
        <Loader message="Loading homework" />
      </Screen>
    );
  }

  if (error && !homework) {
    return (
      <Screen>
        <Header title="Homework" />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  if (!homework) {
    return (
      <Screen>
        <Header title="Homework" />
        <EmptyState
          fullScreen
          icon="notebook-edit-outline"
          title="Homework not found"
          message="It may have been removed. Go back and try again."
        />
      </Screen>
    );
  }

  const todayKey = toDateKey(new Date());
  const status = getHomeworkStatus(homework, todayKey);
  const lecture = getLectureLabel(homework);
  const attachmentCount = homework.attachments.length;

  return (
    <Screen scroll>
      <Header title="Homework" />

      {HOMEWORK_IS_SAMPLE ? <SampleNotice /> : null}

      <Card className="mb-4">
        <View className="mb-3 flex-row items-center justify-between">
          <SubjectTag subject={homework.subject} />
          <StatusPill status={status} label={getDueLabel(homework, todayKey)} />
        </View>

        <AppText variant="h2">{homework.title}</AppText>

        <View className="mt-3 border-t border-line">
          {homework.teacher ? (
            <InfoRow icon="account-outline" label="Teacher" value={homework.teacher} />
          ) : null}
          {homework.subjectType ? (
            <InfoRow icon="shape-outline" label="Type" value={homework.subjectType} />
          ) : null}
          {lecture ? (
            <InfoRow icon="clock-time-four-outline" label="Lecture" value={lecture} />
          ) : null}
          {homework.group ? (
            <InfoRow icon="account-group-outline" label="Group" value={homework.group} />
          ) : null}
          <InfoRow
            icon="calendar-outline"
            label="Given on"
            value={formatDate(homework.assignedDate)}
          />
          <InfoRow
            icon="calendar-check-outline"
            label="Due"
            value={homework.dueDate ? formatDate(homework.dueDate) : "No due date"}
          />
        </View>

        {homework.isEngagement ? (
          <View className="mt-2 flex-row items-center rounded-xl bg-background px-3 py-2">
            <Icon name="information-outline" size={18} color={Colors.textMuted} />
            <AppText variant="caption" tone="muted" className="ml-2 flex-1">
              Given in a substitute lecture.
            </AppText>
          </View>
        ) : null}
      </Card>

      <Card className="mb-4">
        <AppText variant="label" tone="muted" className="mb-2">
          Instructions
        </AppText>
        {homework.description ? (
          <AppText selectable>{homework.description}</AppText>
        ) : (
          <AppText tone="muted">The teacher has not written any instructions.</AppText>
        )}
      </Card>

      {attachmentCount > 0 ? (
        <View>
          <AppText variant="label" tone="muted" className="mb-2 px-1">
            Attachments ({attachmentCount})
          </AppText>

          <View className="gap-4">
            {homework.attachments.map((attachment, index) => (
              <View key={`${attachment.storedName}-${index}`}>
                <AttachmentPreview
                  attachment={attachment}
                  previewHeight={200}
                  onPress={() => openAttachment(homework, attachment)}
                />
                {attachment.url ? (
                  <Button
                    title="Share or save"
                    variant="secondary"
                    size="sm"
                    fullWidth={false}
                    icon="share-variant-outline"
                    className="mt-2"
                    loading={sharing}
                    onPress={() =>
                      shareFile(
                        attachment.url,
                        attachment.name,
                        attachment.mimeType || undefined
                      )
                    }
                  />
                ) : null}
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}