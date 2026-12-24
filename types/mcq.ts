// types/mcq.ts

export interface McqTest {
  id: string | number;
  title: string;
  subject: string;
  status: string; // "live" | "upcoming" | "ended"
  isSubmitted: boolean;
  totalQuestions: number;
  duration: number; // minutes
  testDate?: string; // "2026-11-26"
  startsAt?: string;
  endsAt?: string;
}

export interface McqQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer?: string; // "A" to "D"; only present in results
  studentAnswer?: string; // "A" to "D"; only present in results
}

export type AnswerMap = Record<number, string>;

export interface McqResultSummary {
  total: number;
  answered: number;
  correct: number;
  wrong: number;
  unanswered: number;
  percentage: number;
}