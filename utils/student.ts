import { CONFIG } from "@/utils/config";
import type { StudentSummary } from "@/types/auth";

export function getStudentPhotoUrl(profile?: string | null): string | null {
  return profile ? `${CONFIG.STUDENT_PHOTO_BASE_URL}${profile}` : null;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const second = parts.length > 1 ? parts[1][0] ?? "" : "";
  return (first + second).toUpperCase();
}


// A value is only worth showing if it is real text. A number on its own is an
// internal id (the list of children sends course 56, not "Class 12"), and
// "NA" means nothing.
function readableText(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value !== "string" && typeof value !== "number") continue;
    const text = String(value).trim();
    if (text && !/^\d+$/.test(text) && !/^n\/?a$/i.test(text)) return text;
  }
  return "";
}

// "Class 5 · A", or "" when the server did not send a class name. The old
// "year" field holds ids and college wording, so it is deliberately not used.
export function getStudentClassLine(student: StudentSummary): string {
  const className = readableText(
    student.cor_name,
    student.class_name,
    student.className,
    student.class,
    student.course
  );
  if (!className) return "";

  const section = readableText(student.branch_sub_name, student.section);
  return section ? `${className} \u00B7 ${section}` : className;
}

const CLASS_KEYS = ["cor_name", "className", "class_name"];
const SECTION_KEYS = ["branch_sub_name", "section", "section_name"];

function readText(source: object, keys: string[]): string {
  const record = source as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" || typeof value === "number") {
      const text = String(value).trim();
      if (text && text.toUpperCase() !== "NA") return text;
    }
  }
  return "";
}

// "Class 5 · Section A". The student list's `course` and `year` fields hold
// ids and college wording ("56 - 10", "3rd Year"), so they are never used.
export function getClassLabel(student: object): string {
  const className = readText(student, CLASS_KEYS);
  const section = readText(student, SECTION_KEYS);

  if (className && section) return `${className} \u00B7 Section ${section}`;
  return className || (section ? `Section ${section}` : "");
}