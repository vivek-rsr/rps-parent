import TestCard from "@/components/mcq/TestCard";
import {
  AppModal,
  AppText,
  Button,
  ConfirmModal,
  EmptyState,
  ErrorState,
  Header,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import ApiService from "@/services/ApiService";
import type { McqTest } from "@/types/mcq";
import { CONFIG } from "@/utils/config";
import { firstValue, formatDuration, groupTests, normalizeTest, unwrap } from "@/utils/mcq";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { View } from "react-native";

const fetchTests = async (): Promise<McqTest[]> => {
  const data = unwrap(await ApiService.getMcqTests());
  const list = firstValue(data?.tests, data?.mcq_tests, data?.items, data?.results, []);
  if (!Array.isArray(list)) throw new Error("The test list returned an unexpected response.");

  return list
    .map(normalizeTest)
    .filter((test: McqTest) => test.id !== undefined && test.id !== null);
};

function Section({
  title,
  tests,
  onOpen,
}: {
  title: string;
  tests: McqTest[];
  onOpen: (test: McqTest) => void;
}) {
  if (tests.length === 0) return null;

  return (
    <View className="mb-3">
      <AppText variant="label" tone="muted" className="mb-2 mt-3 px-1">
        {title}
      </AppText>
      {tests.map((test) => (
        <TestCard key={String(test.id)} test={test} onPress={onOpen} />
      ))}
    </View>
  );
}

export default function McqScreen() {
  const router = useRouter();
  const toast = useToast();
  const { data, loading, refreshing, error, refresh, retry } = useApiData<McqTest[]>(
    fetchTests,
    "Unable to load MCQ tests. Please try again."
  );
  const [startFor, setStartFor] = useState<McqTest | null>(null);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  // Refresh when coming back, for example after submitting a test.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      void refresh();
    }, [refresh])
  );

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  const openTest = (test: McqTest) => {
    if (test.isSubmitted) {
      router.push({ pathname: "/mcq-result", params: { testId: String(test.id) } });
    } else if (test.status === "live") {
      setStartFor(test);
    } else if (test.status === "upcoming") {
      setNotice({
        title: "Test not started",
        message: "This test has not started yet. Please come back when it becomes active.",
      });
    } else if (test.status === "ended") {
      setNotice({
        title: "Test ended",
        message: "This test has ended and can no longer be started.",
      });
    } else {
      setNotice({
        title: "Test unavailable",
        message: "This test is not available right now.",
      });
    }
  };

  const startTest = () => {
    if (!startFor) return;
    const test = startFor;
    setStartFor(null);
    router.push({ pathname: "/mcq-test", params: { testId: String(test.id) } });
  };

  if (loading) {
    return (
      <Screen>
        <Header title="MCQ tests" />
        <Loader message="Loading tests" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <Header title="MCQ tests" />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  const groups = groupTests(data ?? []);
  const isEmpty = (data ?? []).length === 0;

  return (
    <Screen scroll refreshing={refreshing} onRefresh={handleRefresh}>
      <Header title="MCQ tests" />

      {isEmpty ? (
        <EmptyState
          icon="clipboard-check-outline"
          title="No tests yet"
          message="Tests set by the school will appear here."
        />
      ) : (
        <View>
          <Section title="LIVE NOW" tests={groups.live} onOpen={openTest} />
          <Section title="UPCOMING" tests={groups.upcoming} onOpen={openTest} />
          <Section title="COMPLETED" tests={groups.completed} onOpen={openTest} />
          <Section title="NOT ATTEMPTED" tests={groups.ended} onOpen={openTest} />
        </View>
      )}

      <ConfirmModal
        visible={startFor !== null}
        title="Start test?"
        message={
          startFor
            ? `${startFor.title}\n\n${startFor.totalQuestions} questions · ${formatDuration(
                startFor.duration
              )}\n\nOnce you start, the timer begins and cannot be paused. Do not leave the app during the test: leaving it ${
                CONFIG.MCQ_MAX_SWITCHES
              } times submits your answers automatically.`
            : ""
        }
        confirmLabel="Start test"
        onConfirm={startTest}
        onCancel={() => setStartFor(null)}
      />

      <AppModal visible={notice !== null} onClose={() => setNotice(null)}>
        <AppText variant="h3">{notice?.title}</AppText>
        <AppText tone="muted" className="mt-2">
          {notice?.message}
        </AppText>
        <Button title="OK" className="mt-5" onPress={() => setNotice(null)} />
      </AppModal>
    </Screen>
  );
}