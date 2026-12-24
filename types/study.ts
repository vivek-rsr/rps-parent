// types/study.ts
// Shapes returned by /notes, /question-bank and /question-bank/subject/:id,
// taken from the old app's code. Every field can be missing.

export interface NotesData {
  drive_link?: string | null;
}

export interface QuestionBankSubject {
  subject_id: number | string;
  subject_name: string;
  session_id?: number | string | null;
  q_count?: number | string | null;
}

export interface QuestionBankData {
  questions?: QuestionBankSubject[];
}

export interface QuestionItem {
  id: number | string;
  question: string;
  marks?: number | string | null;
  questionType?: string | null;
  answer?: string | null;
  mcqOptions?: Record<string, string> | null;
  questionImage?: string | null;
}

export interface QuestionUnit {
  unit_id: number | string;
  unit_number?: number | string | null;
  unit_name?: string | null;
  questions?: QuestionItem[];
}

export interface SubjectQuestionsData {
  units?: QuestionUnit[];
}