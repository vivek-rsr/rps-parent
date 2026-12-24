// utils/mcq.ts
// Helpers for the MCQ test screens. The normalisers accept the several field
// names the server has used (test_name / testName / title, ...), exactly as the
// old screens did, so they work with whichever response the server sends.
// They read untyped server data, hence the `any`.

import type {
  AnswerMap,
  McqQuestion,
  McqResultSummary,
  McqTest,
} from "@/types/mcq";

export const OPTION_LABELS = ["A", "B", "C", "D"];

// The server wraps responses a few levels deep ({ data: { data: ... } }).
export function unwrap(response: any): any {
  let result = response;
  for (let i = 0; i < 3; i++) {
    if (result && typeof result === "object" && result.data !== undefined) {
      result = result.data;
    } else {
      break;
    }
  }
  return result;
}

export function firstValue(...values: any[]): any {
  return values.find((value) => value !== undefined && value !== null && value !== "");
}

function combineDateTime(date: any, time: any): string | undefined {
  if (!date || !time) return undefined;
  return `${String(date).slice(0, 10)}T${String(time)}`;
}

export function normalizeTest(item: any): McqTest {
  const testDate = firstValue(item?.test_date, item?.testDate, item?.date);
  const startTime = firstValue(item?.test_start_time, item?.start_time, item?.startTime);
  const endTime = firstValue(item?.test_end_time, item?.end_time, item?.endTime);
  const submitted = firstValue(item?.is_submitted, item?.isSubmitted, item?.submitted, 0);

  return {
    id: firstValue(item?.test_id, item?.testId, item?.id),
    title: String(firstValue(item?.test_name, item?.testName, item?.title, "MCQ test")),
    subject: String(firstValue(item?.subject_name, item?.subjectName, item?.subject, "")),
    status: String(firstValue(item?.status, "upcoming")).toLowerCase(),
    isSubmitted:
      submitted === true ||
      submitted === 1 ||
      submitted === "1" ||
      String(submitted).toLowerCase() === "true",
    totalQuestions: Number(
      firstValue(item?.total_questions, item?.totalQuestions, item?.question_count, 0)
    ),
    duration: Number(
      firstValue(item?.test_duration, item?.duration, item?.duration_minutes, 0)
    ),
    testDate: testDate ? String(testDate).slice(0, 10) : undefined,
    startsAt: combineDateTime(testDate, startTime),
    endsAt: combineDateTime(testDate, endTime),
  };
}

export type TestGroups = {
  live: McqTest[];
  upcoming: McqTest[];
  completed: McqTest[];
  ended: McqTest[];
};

export function groupTests(tests: McqTest[]): TestGroups {
  return {
    live: tests.filter((t) => t.status === "live" && !t.isSubmitted),
    upcoming: tests.filter((t) => t.status === "upcoming" && !t.isSubmitted),
    completed: tests.filter((t) => t.isSubmitted),
    ended: tests.filter((t) => t.status === "ended" && !t.isSubmitted),
  };
}

export function formatDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return "Duration not specified";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours > 0 && rest > 0) return `${hours} h ${rest} min`;
  if (hours > 0) return `${hours} h`;
  return `${rest} min`;
}

// ── Questions ───────────────────────────────────────────────────────────────

function normalizeOptions(item: any): string[] {
  const raw = firstValue(item?.options, item?.choices, item?.option_list, item?.answers);

  if (Array.isArray(raw)) {
    return raw
      .map((option: any) =>
        typeof option === "string"
          ? option
          : firstValue(
              option?.option_text,
              option?.optionText,
              option?.text,
              option?.value,
              option?.answer
            )
      )
      .filter(Boolean)
      .slice(0, 4);
  }

  return [
    firstValue(item?.option1, item?.option_a, item?.optionA),
    firstValue(item?.option2, item?.option_b, item?.optionB),
    firstValue(item?.option3, item?.option_c, item?.optionC),
    firstValue(item?.option4, item?.option_d, item?.optionD),
  ]
    .filter(Boolean)
    .map(String);
}

// 1-4 or "a"-"d" -> "A"-"D"
function normalizeAnswer(value: any): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;

  if (typeof value === "number" || /^\d+$/.test(String(value))) {
    const number = Number(value);
    if (number >= 1 && number <= 4) return OPTION_LABELS[number - 1];
  }

  const answer = String(value).trim().toUpperCase();
  return OPTION_LABELS.includes(answer) ? answer : undefined;
}

export function normalizeQuestion(item: any, index: number): McqQuestion {
  return {
    id: Number(firstValue(item?.question_id, item?.questionId, item?.id, index + 1)),
    question: String(
      firstValue(
        item?.question_text,
        item?.questionText,
        item?.question,
        item?.text,
        "Question text unavailable"
      )
    ),
    options: normalizeOptions(item),
    correctAnswer: normalizeAnswer(
      firstValue(
        item?.correct_answer,
        item?.correctAnswer,
        item?.correct_option,
        item?.correct_option_number
      )
    ),
    studentAnswer: normalizeAnswer(
      firstValue(
        item?.student_answer,
        item?.studentAnswer,
        item?.answer,
        item?.selected_answer
      )
    ),
  };
}

export function getQuestionList(data: any): any[] {
  const candidates = [
    data?.questions,
    data?.test?.questions,
    data?.items,
    data?.results,
    data?.answers,
    data?.data?.questions,
  ];
  return candidates.find(Array.isArray) || [];
}

// A question to be answered: the correct answer and any earlier answer are
// dropped, so they are never held in memory during the exam.
export function toExamQuestion(question: McqQuestion): McqQuestion {
  return { ...question, correctAnswer: undefined, studentAnswer: undefined };
}

// ── Time ────────────────────────────────────────────────────────────────────

function normalizeDateTime(value: any): string | null {
  return value ? String(value).replace(" ", "T") : null;
}

function normalizeEndTime(data: any): string | null {
  const direct = firstValue(
    data?.ends_at,
    data?.endsAt,
    data?.end_datetime,
    data?.endDateTime,
    data?.end_time
  );
  const date = firstValue(data?.test_date, data?.testDate, data?.date);

  if (direct) {
    const value = String(direct);
    // A bare time such as "12:30:00" belongs to the test date.
    if (/^\d{2}:\d{2}(:\d{2})?$/.test(value) && date) {
      return normalizeDateTime(`${String(date).slice(0, 10)} ${value}`);
    }
    return normalizeDateTime(value);
  }

  const time = firstValue(data?.test_end_time, data?.end_time, data?.endTime);
  if (date && time) return normalizeDateTime(`${String(date).slice(0, 10)} ${time}`);
  return null;
}

// The moment the exam ends, as a timestamp. A fixed end time wins; otherwise
// the duration counts from now. null means the test has no time limit.
export function resolveEndsAt(meta: any, now: number = Date.now()): number | null {
  const endTime = normalizeEndTime(meta);
  if (endTime) {
    const timestamp = new Date(endTime).getTime();
    if (!Number.isNaN(timestamp)) return timestamp;
  }

  const duration = Number(
    firstValue(meta?.test_duration, meta?.duration, meta?.duration_minutes)
  );
  return duration > 0 ? now + duration * 60 * 1000 : null;
}

// Counted from the end timestamp every time, so it stays correct even if the
// app was in the background and its timers were paused.
export function secondsRemaining(endsAt: number | null, now: number = Date.now()): number | null {
  if (endsAt === null) return null;
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

// "01:05:09"
export function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hours, minutes, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

// ── Submitting and results ─────────────────────────────────────────────────

// Only answered questions are sent; answers go as numbers 1-4.
export function buildSubmitPayload(questions: McqQuestion[], answers: AnswerMap) {
  return questions
    .filter((question) => answers[question.id])
    .map((question) => ({
      question_id: question.id,
      answer: OPTION_LABELS.indexOf(answers[question.id]) + 1,
    }));
}

function toNumber(value: any): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

// Prefers the totals the server sends and works out the rest from the questions.
export function computeResult(
  questions: McqQuestion[],
  answers: AnswerMap,
  data: any
): McqResultSummary {
  const total = toNumber(
    firstValue(data?.total_questions, data?.totalQuestions, data?.total, questions.length)
  );
  const answered = questions.filter((q) => answers[q.id] !== undefined).length;

  const correctFromApi = firstValue(
    data?.correct_answers,
    data?.correctAnswers,
    data?.correct,
    data?.total_correct
  );
  const wrongFromApi = firstValue(
    data?.wrong_answers,
    data?.wrongAnswers,
    data?.wrong,
    data?.total_wrong
  );
  const percentageFromApi = firstValue(
    data?.percentage,
    data?.score_percentage,
    data?.scorePercentage
  );

  const correctFromQuestions = questions.filter(
    (q) => answers[q.id] !== undefined && q.correctAnswer !== undefined && answers[q.id] === q.correctAnswer
  ).length;

  const correct = correctFromApi !== undefined ? toNumber(correctFromApi) : correctFromQuestions;
  const wrong =
    wrongFromApi !== undefined ? toNumber(wrongFromApi) : Math.max(0, answered - correct);
  const unanswered = Math.max(0, questions.length - answered);
  const percentage =
    percentageFromApi !== undefined
      ? toNumber(percentageFromApi)
      : total > 0
      ? Math.round((correct / total) * 100)
      : 0;

  return { total, answered, correct, wrong, unanswered, percentage };
}

// The server answers 409 (or says so) when the test was already submitted.
export function isAlreadySubmitted(error: unknown): boolean {
  const status = (error as { status?: number } | null)?.status;
  const message = error instanceof Error ? error.message : "";
  return status === 409 || /already submitted/i.test(message);
}