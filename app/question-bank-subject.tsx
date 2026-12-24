import QuestionCard from "@/components/study/QuestionCard";
import {
  Chip,
  EmptyState,
  ErrorState,
  Header,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useApiData } from "@/hooks/use-api-data";
import { useOpenLink } from "@/hooks/use-open-link";
import ApiService from "@/services/ApiService";
import {
  flattenQuestions,
  getQuestionTypes,
  getUnits,
  type FlatQuestion,
} from "@/utils/question-bank";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, RefreshControl, ScrollView } from "react-native";

export default function QuestionBankSubjectScreen() {
  const { id, name } = useLocalSearchParams<{ id?: string; name?: string }>();
  const toast = useToast();
  const { openWeb } = useOpenLink();

  const fetchQuestions = useCallback(
    () =>
      ApiService.getQuestionsBySubject(id ?? "").then((response) =>
        flattenQuestions(response.data?.units)
      ),
    [id]
  );
  const { data, loading, refreshing, error, refresh, retry } = useApiData<
    FlatQuestion[]
  >(fetchQuestions, "Could not load questions. Please try again.");

  const [unitId, setUnitId] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);

  if (!id) return <Redirect href="/question-bank" />;

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  if (loading) {
    return (
      <Screen>
        <Header title={name ?? "Questions"} />
        <Loader message="Loading questions" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <Header title={name ?? "Questions"} />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  const questions = data ?? [];
  const units = getUnits(questions);
  const types = getQuestionTypes(questions);
  const visible = questions.filter(
    (q) => (!unitId || q.unitId === unitId) && (!type || q.type === type)
  );
  const filtering = unitId !== null || type !== null;

  return (
    <Screen>
      <Header
        title={name ?? "Questions"}
        subtitle={`${visible.length} of ${questions.length} questions`}
      />

      {units.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, marginBottom: 8 }}
          contentContainerStyle={{ gap: 8 }}
        >
          <Chip label="All units" selected={unitId === null} onPress={() => setUnitId(null)} />
          {units.map((unit) => (
            <Chip
              key={unit.id}
              label={unit.label}
              selected={unitId === unit.id}
              onPress={() => setUnitId(unit.id)}
            />
          ))}
        </ScrollView>
      ) : null}

      {types.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, marginBottom: 8 }}
          contentContainerStyle={{ gap: 8 }}
        >
          <Chip label="All types" selected={type === null} onPress={() => setType(null)} />
          {types.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={type === item}
              onPress={() => setType(item)}
            />
          ))}
        </ScrollView>
      ) : null}

      <FlatList
        data={visible}
        keyExtractor={(item) => item.key}
        renderItem={({ item, index }) => (
          <QuestionCard question={item} number={index + 1} onOpenImage={openWeb} />
        )}
        initialNumToRender={6}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingTop: 4, paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          filtering ? (
            <EmptyState
              fullScreen
              icon="filter-off-outline"
              title="No questions match"
              message="Try a different unit or question type."
              actionLabel="Clear filters"
              onAction={() => {
                setUnitId(null);
                setType(null);
              }}
            />
          ) : (
            <EmptyState
              fullScreen
              icon="file-question-outline"
              title="No questions yet"
              message="There are no questions for this subject yet."
            />
          )
        }
      />
    </Screen>
  );
}