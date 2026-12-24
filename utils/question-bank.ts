// utils/question-bank.ts

import type { QuestionUnit } from "@/types/study";

export interface FlatQuestion {
  key: string; // unique across units
  text: string;
  marks: number;
  type: string;
  answer: string;
  options: [string, string][]; // [letter, text] for multiple-choice questions
  image: string | null;
  unitId: string;
  unitLabel: string;
}

function toMarks(value: unknown): number {
  const parsed = typeof value === "number" ? value : parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

// "Unit 2: Algebra", "Unit 2" or "Algebra", depending on what the server sent.
function unitLabelOf(unit: QuestionUnit): string {
  const number = unit.unit_number != null && unit.unit_number !== "" ? `Unit ${unit.unit_number}` : "";
  const name = unit.unit_name?.trim() ?? "";
  if (number && name) return `${number}: ${name}`;
  return number || name || "General";
}

// The server groups questions by unit; the screen wants one flat list.
export function flattenQuestions(units?: QuestionUnit[] | null): FlatQuestion[] {
  const result: FlatQuestion[] = [];

  for (const unit of units ?? []) {
    const unitId = String(unit.unit_id);
    const unitLabel = unitLabelOf(unit);

    for (const item of unit.questions ?? []) {
      result.push({
        key: `${unitId}-${item.id}`,
        text: (item.question ?? "").trim(),
        marks: toMarks(item.marks),
        type: item.questionType?.trim() ?? "",
        answer: (item.answer ?? "").trim(),
        options: Object.entries(item.mcqOptions ?? {}).sort(([a], [b]) => a.localeCompare(b)),
        image: item.questionImage || null,
        unitId,
        unitLabel,
      });
    }
  }
  return result;
}

export function getUnits(questions: FlatQuestion[]): { id: string; label: string }[] {
  const seen = new Map<string, string>();
  for (const question of questions) {
    if (!seen.has(question.unitId)) seen.set(question.unitId, question.unitLabel);
  }
  return Array.from(seen, ([id, label]) => ({ id, label }));
}

export function getQuestionTypes(questions: FlatQuestion[]): string[] {
  return Array.from(new Set(questions.map((q) => q.type).filter(Boolean)));
}