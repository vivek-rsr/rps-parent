import {
  AppText,
  Card,
  EmptyState,
  ErrorState,
  Header,
  Icon,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useApiData } from "@/hooks/use-api-data";
import ApiService from "@/services/ApiService";
import type { QuestionBankSubject } from "@/types/study";
import { useRouter } from "expo-router";
import { View } from "react-native";

const fetchSubjects = () =>
  ApiService.getQuestionBank().then((response) => response.data?.questions ?? []);

export default function QuestionBankScreen() {
  const router = useRouter();
  const toast = useToast();
  const { data, loading, refreshing, error, refresh, retry } = useApiData<
    QuestionBankSubject[]
  >(fetchSubjects, "Could not load the question bank. Please try again.");

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  if (loading) {
    return (
      <Screen>
        <Header title="Question bank" />
        <Loader message="Loading subjects" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <Header title="Question bank" />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  const subjects = data ?? [];

  return (
    <Screen scroll refreshing={refreshing} onRefresh={handleRefresh}>
      <Header title="Question bank" subtitle="Choose a subject" />

      {subjects.length === 0 ? (
        <EmptyState
          icon="file-question-outline"
          title="No questions yet"
          message="Practice questions will appear here once the school adds them."
        />
      ) : (
        <View className="gap-3">
          {subjects.map((subject) => {
            const count = Number(subject.q_count) || 0;

            return (
              <Card
                key={String(subject.subject_id)}
                accessibilityLabel={`Open ${subject.subject_name} questions`}
                onPress={() =>
                  router.push({
                    pathname: "/question-bank-subject",
                    params: {
                      id: String(subject.subject_id),
                      name: subject.subject_name,
                    },
                  })
                }
              >
                <View className="flex-row items-center">
                  <View className="mr-3 h-12 w-12 items-center justify-center rounded-full bg-primary-soft">
                    <Icon name="file-question-outline" size={24} color={Colors.primaryDark} />
                  </View>
                  <View className="flex-1">
                    <AppText variant="bodyBold" numberOfLines={2}>
                      {subject.subject_name}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {count} {count === 1 ? "question" : "questions"}
                    </AppText>
                  </View>
                  <Icon name="chevron-right" size={24} color={Colors.silver} />
                </View>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}