import OptionButton, { type OptionState } from "@/components/mcq/OptionButton";
import {
  AppText,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Header,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import ApiService from "@/services/ApiService";
import type { AnswerMap, McqQuestion, McqResultSummary } from "@/types/mcq";
import {
  OPTION_LABELS,
  computeResult,
  firstValue,
  getQuestionList,
  normalizeQuestion,
  unwrap,
} from "@/utils/mcq";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

type ResultData = {
  title: string;
  subject: string;
  questions: McqQuestion[];
  summary: McqResultSummary;
};

type Filter = "all" | "correct" | "wrong" | "unanswered";

function statusOf(question: McqQuestion): "correct" | "wrong" | "unanswered" {
  if (!question.studentAnswer) return "unanswered";
  return question.studentAnswer === question.correctAnswer ? "correct" : "wrong";
}

function optionState(question: McqQuestion, label: string): OptionState {
  const chosen = question.studentAnswer === label;
  const isCorrect = question.correctAnswer === label;

  if (isCorrect && chosen) return "correct";
  if (chosen) return question.correctAnswer ? "wrong" : "selected";
  if (isCorrect) return "missed";
  return "idle";
}

function Tile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "primary" | "danger" | "muted";
}) {
  return (
    <View className="flex-1 items-center rounded-2xl border border-line bg-surface py-3">
      <AppText variant="h2" tone={tone}>
        {value}
      </AppText>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

export default function McqResultScreen() {
  const { testId } = useLocalSearchParams<{ testId?: string }>();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>("all");

  const fetchResult = useCallback(async (): Promise<ResultData> => {
    const data = unwrap(await ApiService.getMcqTestResult(testId ?? ""));
    const meta = data?.test || data;
    const questions = getQuestionList(data).map(normalizeQuestion);

    const answers: AnswerMap = {};
    for (const question of questions) {
      if (question.studentAnswer) answers[question.id] = question.studentAnswer;
    }

    return {
      title: String(firstValue(meta?.test_name, meta?.testName, meta?.title, "MCQ test")),
      subject: String(firstValue(meta?.subject_name, meta?.subjectName, meta?.subject, "")),
      questions,
      summary: computeResult(questions, answers, data),
    };
  }, [testId]);

  const { data, loading, refreshing, error, refresh, retry } = useApiData<ResultData>(
    fetchResult,
    "Unable to load the result. Please try again."
  );

  if (!testId) return <Redirect href="/mcq" />;

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  if (loading) {
    return (
      <Screen>
        <Header title="Result" />
        <Loader message="Loading result" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <Header title="Result" />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  if (!data) return null;

  const { summary, questions } = data;
  const percentage = Math.round(summary.percentage);
  const scoreTone = percentage >= 60 ? "primary" : percentage >= 40 ? "default" : "danger";
  const visible = questions.filter((q) => filter === "all" || statusOf(q) === filter);

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: `All (${questions.length})` },
    { key: "correct", label: `Correct (${summary.correct})` },
    { key: "wrong", label: `Wrong (${summary.wrong})` },
    { key: "unanswered", label: `Skipped (${summary.unanswered})` },
  ];

  return (
    <Screen scroll refreshing={refreshing} onRefresh={handleRefresh}>
      <Header title="Result" subtitle={data.title} />

      <Card className="mb-3">
        {data.subject ? (
          <AppText variant="label" tone="muted">
            {data.subject}
          </AppText>
        ) : null}
        <AppText variant="h1" tone={scoreTone} className="mt-1">
          {percentage}%
        </AppText>
        <AppText tone="muted">
          {summary.correct} correct out of {summary.total} questions
        </AppText>
      </Card>

      <View className="mb-4 flex-row gap-3">
        <Tile label="Correct" value={summary.correct} tone="primary" />
        <Tile label="Wrong" value={summary.wrong} tone="danger" />
        <Tile label="Skipped" value={summary.unanswered} tone="muted" />
      </View>

      {questions.length === 0 ? (
        <EmptyState
          icon="clipboard-text-outline"
          title="No review available"
          message="The question review is not available for this test."
        />
      ) : (
        <View>
          <View className="mb-3 flex-row flex-wrap gap-2">
            {filters.map((item) => (
              <Chip
                key={item.key}
                label={item.label}
                selected={filter === item.key}
                onPress={() => setFilter(item.key)}
              />
            ))}
          </View>

          {visible.map((question, index) => {
            const status = statusOf(question);

            return (
              <Card key={question.id} className="mb-3">
                <AppText variant="label" tone="muted" className="mb-2">
                  Question {questions.indexOf(question) + 1}
                </AppText>
                <AppText variant="bodyBold">{question.question}</AppText>

                <View className="mt-3 gap-2">
                  {question.options.map((text, i) => (
                    <OptionButton
                      key={OPTION_LABELS[i]}
                      label={OPTION_LABELS[i]}
                      text={text}
                      state={optionState(question, OPTION_LABELS[i])}
                    />
                  ))}
                </View>

                <AppText
                  variant="caption"
                  tone={status === "correct" ? "primary" : status === "wrong" ? "danger" : "muted"}
                  className="mt-3 font-semibold"
                >
                  {status === "unanswered"
                    ? "Not answered"
                    : `Your answer: ${question.studentAnswer}`}
                  {question.correctAnswer && status !== "correct"
                    ? ` · Correct answer: ${question.correctAnswer}`
                    : ""}
                </AppText>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}