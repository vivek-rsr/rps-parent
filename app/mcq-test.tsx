import OptionButton from "@/components/mcq/OptionButton";
import QuestionPalette from "@/components/mcq/QuestionPalette";
import ProgressBar from "@/components/academics/ProgressBar";
import {
  AppModal,
  AppText,
  Button,
  Card,
  ConfirmModal,
  ErrorState,
  Header,
  Icon,
  Loader,
  Screen,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useMcqExam } from "@/hooks/use-mcq-exam";
import { OPTION_LABELS, formatClock } from "@/utils/mcq";
import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

export default function McqTestScreen() {
  const { testId } = useLocalSearchParams<{ testId?: string }>();
  const exam = useMcqExam(testId);
  const [paletteOpen, setPaletteOpen] = useState(false);

  if (exam.phase === "loading" || exam.phase === "submitted") {
    return (
      <Screen>
        <Stack.Screen options={{ gestureEnabled: false }} />
        <Loader message={exam.phase === "loading" ? "Loading test" : "Opening your result"} />
      </Screen>
    );
  }

  if (exam.phase === "error") {
    return (
      <Screen>
        <Header title="MCQ test" />
        <ErrorState fullScreen message={exam.errorMessage} onRetry={exam.reload} />
      </Screen>
    );
  }

  const question = exam.questions[exam.index];
  const total = exam.questions.length;
  const answeredCount = total - exam.unansweredCount;
  const isLast = exam.index === total - 1;
  const isMarked = exam.marked.includes(question.id);
  const timeIsLow = exam.secondsLeft !== null && exam.secondsLeft <= 300;

  return (
    <Screen padded={false}>
      {/* No swipe-back during the test: leaving goes through the confirmation. */}
      <Stack.Screen options={{ gestureEnabled: false }} />

      <View className="px-4">
        <View className="flex-row items-center py-3">
          <View className="flex-1 pr-3">
            <AppText variant="h3" numberOfLines={1}>
              {exam.title}
            </AppText>
            {exam.subject ? (
              <AppText variant="caption" tone="muted" numberOfLines={1}>
                {exam.subject}
              </AppText>
            ) : null}
          </View>

          {exam.secondsLeft !== null ? (
            <View
              className={`mr-2 flex-row items-center rounded-full px-3 py-1.5 ${
                timeIsLow ? "bg-danger-soft" : "bg-primary-soft"
              }`}
            >
              <Icon
                name="timer-outline"
                size={16}
                color={timeIsLow ? Colors.danger : Colors.primaryDark}
              />
              <Text
                style={{
                  marginLeft: 4,
                  fontWeight: "700",
                  fontSize: 14,
                  fontVariant: ["tabular-nums"],
                  color: timeIsLow ? "#B02A2A" : Colors.primaryDark,
                }}
              >
                {formatClock(exam.secondsLeft)}
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={exam.requestLeave}
            accessibilityRole="button"
            accessibilityLabel="Leave the test"
            className="h-10 w-10 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
          >
            <Icon name="close" size={20} color={Colors.text} />
          </Pressable>
        </View>

        <ProgressBar value={(answeredCount / total) * 100} tone="success" />
        <AppText variant="caption" tone="muted" className="mb-2 mt-2">
          Question {exam.index + 1} of {total} · {answeredCount} answered
        </AppText>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Card>
          <View className="mb-3 flex-row items-center justify-between">
            <AppText variant="label" tone="muted">
              Question {exam.index + 1}
            </AppText>
            <Pressable
              onPress={() => exam.toggleMark(question.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isMarked }}
              accessibilityLabel="Mark for review"
              className="flex-row items-center active:opacity-70"
            >
              <Icon
                name={isMarked ? "flag" : "flag-outline"}
                size={18}
                color={isMarked ? Colors.warningDark : Colors.textMuted}
              />
              <AppText
                variant="caption"
                tone={isMarked ? "warning" : "muted"}
                className="ml-1 font-semibold"
              >
                {isMarked ? "Marked" : "Mark for review"}
              </AppText>
            </Pressable>
          </View>
          <AppText variant="bodyBold" selectable>
            {question.question}
          </AppText>
        </Card>

        <View className="mt-4 gap-3">
          {question.options.map((text, i) => {
            const label = OPTION_LABELS[i];
            return (
              <OptionButton
                key={label}
                label={label}
                text={text}
                state={exam.answers[question.id] === label ? "selected" : "idle"}
                onPress={() => exam.selectAnswer(question.id, label)}
              />
            );
          })}
        </View>
      </ScrollView>

      <View className="flex-row items-center gap-3 border-t border-line bg-surface px-4 py-3">
        <View className="flex-1">
          <Button
            title="Previous"
            variant="outline"
            disabled={exam.index === 0}
            onPress={() => exam.goTo(exam.index - 1)}
          />
        </View>

        <Pressable
          onPress={() => setPaletteOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Show all questions"
          className="h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface active:opacity-70"
        >
          <Icon name="view-grid-outline" size={22} color={Colors.text} />
        </Pressable>

        <View className="flex-1">
          {isLast ? (
            <Button title="Submit" onPress={exam.requestSubmit} />
          ) : (
            <Button title="Next" onPress={() => exam.goTo(exam.index + 1)} />
          )}
        </View>
      </View>

      <AppModal visible={paletteOpen} onClose={() => setPaletteOpen(false)}>
        <QuestionPalette
          questions={exam.questions}
          answers={exam.answers}
          marked={exam.marked}
          current={exam.index}
          onSelect={(i) => {
            exam.goTo(i);
            setPaletteOpen(false);
          }}
          onClose={() => setPaletteOpen(false)}
        />
      </AppModal>

      <ConfirmModal
        visible={exam.confirmation !== null}
        title={exam.confirmation === "submit" ? "Submit test?" : "Leave the test?"}
        message={
          exam.confirmation === "submit"
            ? exam.unansweredCount > 0
              ? `You have ${exam.unansweredCount} unanswered question${
                  exam.unansweredCount === 1 ? "" : "s"
                }. Submit anyway? You cannot change your answers afterwards.`
              : "Submit your answers now? You cannot change them afterwards."
            : "Your answers are saved on this phone, and you can continue until the time ends. The timer keeps running."
        }
        confirmLabel={exam.confirmation === "submit" ? "Submit" : "Leave"}
        destructive={exam.confirmation === "leave"}
        loading={exam.submitting}
        onConfirm={exam.confirm}
        onCancel={exam.cancelConfirmation}
      />

      <AppModal
        visible={exam.notice !== null}
        onClose={exam.dismissNotice}
        dismissable={exam.notice?.kind === "warning"}
      >
        <AppText variant="h3">{exam.notice?.title}</AppText>
        <AppText tone="muted" className="mt-2">
          {exam.notice?.message}
        </AppText>
        {exam.notice?.kind === "failed" ? (
          <Button title="Try again" className="mt-5" onPress={exam.retrySubmit} />
        ) : exam.notice?.kind === "warning" ? (
          <Button title="I understand" className="mt-5" onPress={exam.dismissNotice} />
        ) : null}
      </AppModal>

      <AppModal
        visible={exam.submitting && exam.confirmation === null && exam.notice?.kind !== "failed"}
        onClose={() => {}}
        dismissable={false}
      >
        <Loader fullScreen={false} message="Submitting your answers" />
      </AppModal>
    </Screen>
  );
}