import ApiService from "@/services/ApiService";
import type { AnswerMap, McqQuestion } from "@/types/mcq";
import { CONFIG } from "@/utils/config";
import { getErrorMessage } from "@/utils/errors";
import {
  buildSubmitPayload,
  getQuestionList,
  isAlreadySubmitted,
  normalizeQuestion,
  resolveEndsAt,
  secondsRemaining,
  toExamQuestion,
  unwrap,
} from "@/utils/mcq";
import { clearDraft, loadDraft, saveDraft } from "@/utils/mcq-draft";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, BackHandler, type AppStateStatus } from "react-native";

export type ExamPhase = "loading" | "error" | "ready" | "submitted";
export type Confirmation = "submit" | "leave" | null;
export type ExamNotice = {
  kind: "warning" | "terminated" | "failed";
  title: string;
  message: string;
};

export function useMcqExam(testId: string | undefined) {
  const router = useRouter();

  const [phase, setPhase] = useState<ExamPhase>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [title, setTitle] = useState("MCQ test");
  const [subject, setSubject] = useState("");
  const [questions, setQuestions] = useState<McqQuestion[]>([]);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const [notice, setNotice] = useState<ExamNotice | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Latest values for callbacks that outlive a render.
  const questionsRef = useRef<McqQuestion[]>([]);
  const answersRef = useRef<AnswerMap>({});
  const markedRef = useRef<number[]>([]);
  const endsAtRef = useRef<number | null>(null);
  const violationsRef = useRef(0);
  const submittingRef = useRef(false);
  const autoSubmitRef = useRef(false);

  // Saves the exam in progress on the phone.
  const persist = useCallback(() => {
    if (!testId) return;
    void saveDraft(testId, {
      answers: answersRef.current,
      marked: markedRef.current,
      violations: violationsRef.current,
      endsAt: endsAtRef.current,
    });
  }, [testId]);

  // ── Load the test ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!testId) {
      setErrorMessage("This test could not be found.");
      setPhase("error");
      return;
    }

    let active = true;
    setPhase("loading");

    (async () => {
      try {
        const data = unwrap(await ApiService.getMcqTest(testId));
        const meta = data?.test || data;
        const list = getQuestionList(data).map(normalizeQuestion).map(toExamQuestion);
        if (!active) return;

        if (list.length === 0) {
          setErrorMessage("No questions are available for this test yet.");
          setPhase("error");
          return;
        }

        // An exam already in progress keeps its own end time, so leaving and
        // coming back cannot give extra time.
        const draft = await loadDraft(testId);
        const end = draft?.endsAt ?? resolveEndsAt(meta);
        if (!active) return;

        if (end !== null && secondsRemaining(end) === 0) {
          setErrorMessage("This test has already ended.");
          setPhase("error");
          return;
        }

        const validIds = new Set(list.map((question) => question.id));
        const restored: AnswerMap = {};
        for (const [key, value] of Object.entries(draft?.answers ?? {})) {
          if (validIds.has(Number(key))) restored[Number(key)] = value;
        }
        const restoredMarked = (draft?.marked ?? []).filter((id) => validIds.has(id));

        questionsRef.current = list;
        answersRef.current = restored;
        markedRef.current = restoredMarked;
        endsAtRef.current = end;
        violationsRef.current = draft?.violations ?? 0;
        autoSubmitRef.current = false;

        setTitle(String(meta?.test_name ?? meta?.testName ?? meta?.title ?? "MCQ test"));
        setSubject(String(meta?.subject_name ?? meta?.subjectName ?? meta?.subject ?? ""));
        setQuestions(list);
        setAnswers(restored);
        setMarked(restoredMarked);
        setIndex(0);
        setEndsAt(end);
        setSecondsLeft(secondsRemaining(end));
        setPhase("ready");
        persist();
      } catch (error) {
        if (!active) return;
        if (isAlreadySubmitted(error)) {
          router.replace({ pathname: "/mcq-result", params: { testId } });
          return;
        }
        setErrorMessage(getErrorMessage(error, "Unable to load this test. Please try again."));
        setPhase("error");
      }
    })();

    return () => {
      active = false;
    };
  }, [testId, reloadKey, persist, router]);

  // ── Submit ────────────────────────────────────────────────────────────────
  const performSubmit = useCallback(
    async (automatic: boolean) => {
      if (!testId || submittingRef.current) return;
      submittingRef.current = true;
      setSubmitting(true);
      setConfirmation(null);

      const finish = async () => {
        await clearDraft(testId);
        setPhase("submitted");
        router.replace({ pathname: "/mcq-result", params: { testId } });
      };

      try {
        await ApiService.submitMcqTest(
          testId,
          buildSubmitPayload(questionsRef.current, answersRef.current)
        );
        await finish();
      } catch (error) {
        if (isAlreadySubmitted(error)) {
          await finish();
          return;
        }
        setNotice({
          kind: "failed",
          title: "Could not submit",
          message: automatic
            ? "Your answers could not be sent. Check your internet connection and try again. They are saved on this phone."
            : getErrorMessage(error, "Your answers could not be sent. Please try again."),
        });
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [testId, router]
  );

  const retrySubmit = useCallback(() => {
    setNotice(null);
    void performSubmit(true);
  }, [performSubmit]);

  // ── Timer ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "ready" || endsAt === null) return;
    const tick = () => setSecondsLeft(secondsRemaining(endsAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [phase, endsAt]);

  // Time is up: submit once. If it fails, the notice offers a retry.
  useEffect(() => {
    if (phase === "ready" && secondsLeft === 0 && !autoSubmitRef.current) {
      autoSubmitRef.current = true;
      void performSubmit(true);
    }
  }, [phase, secondsLeft, performSubmit]);

  // ── Leaving the app counts as a warning ───────────────────────────────────
  useEffect(() => {
    if (phase !== "ready") return;

    const max = CONFIG.MCQ_MAX_SWITCHES;
    let previous: AppStateStatus = AppState.currentState;

    const subscription = AppState.addEventListener("change", (next) => {
      const leaving = previous === "active" && (next === "inactive" || next === "background");
      previous = next;
      if (!leaving || submittingRef.current) return;

      violationsRef.current += 1;
      persist();

      if (violationsRef.current >= max) {
        setNotice({
          kind: "terminated",
          title: "Test submitted",
          message: "You left the test too many times, so your answers are being submitted.",
        });
        void performSubmit(true);
      } else {
        const remaining = max - violationsRef.current;
        setNotice({
          kind: "warning",
          title: "Warning",
          message: `Do not leave the test. Leaving it ${remaining} more time${
            remaining === 1 ? "" : "s"
          } will submit your answers automatically.`,
        });
      }
    });

    return () => subscription.remove();
  }, [phase, persist, performSubmit]);

  // The phone's back button asks first, instead of leaving.
  useEffect(() => {
    if (phase !== "ready") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setConfirmation("leave");
      return true;
    });
    return () => subscription.remove();
  }, [phase]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const selectAnswer = useCallback(
    (questionId: number, option: string) => {
      const next = { ...answersRef.current, [questionId]: option };
      answersRef.current = next;
      setAnswers(next);
      persist();
    },
    [persist]
  );

  const toggleMark = useCallback(
    (questionId: number) => {
      const next = markedRef.current.includes(questionId)
        ? markedRef.current.filter((id) => id !== questionId)
        : [...markedRef.current, questionId];
      markedRef.current = next;
      setMarked(next);
      persist();
    },
    [persist]
  );

  const goTo = useCallback((target: number) => {
    setIndex(Math.max(0, Math.min(target, questionsRef.current.length - 1)));
  }, []);

  const requestSubmit = useCallback(() => {
    if (!submittingRef.current) setConfirmation("submit");
  }, []);
  const requestLeave = useCallback(() => setConfirmation("leave"), []);
  const cancelConfirmation = useCallback(() => setConfirmation(null), []);

  const confirm = useCallback(() => {
    if (confirmation === "submit") {
      void performSubmit(false);
    } else if (confirmation === "leave") {
      setConfirmation(null);
      router.back(); // the draft stays on the phone
    }
  }, [confirmation, performSubmit, router]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const dismissNotice = useCallback(() => setNotice(null), []);

  return {
    phase,
    errorMessage,
    title,
    subject,
    questions,
    answers,
    marked,
    index,
    secondsLeft,
    submitting,
    confirmation,
    notice,
    unansweredCount: questions.filter((question) => !answers[question.id]).length,
    selectAnswer,
    toggleMark,
    goTo,
    requestSubmit,
    requestLeave,
    cancelConfirmation,
    confirm,
    retrySubmit,
    dismissNotice,
    reload,
  };
}