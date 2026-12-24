// utils/attendance.ts

import type { AttendanceDay } from "@/types/academics";

export type DayStatus = "present" | "absent" | "holiday" | "none";

export function toNumber(value: unknown): number {
  const parsed = typeof value === "number" ? value : parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

// Days without classes (Sundays, breaks) come back as "A" with no classes,
// so they count as "none", not absent.
export function getDayStatus(day?: AttendanceDay | null): DayStatus {
  if (!day) return "none";
  if (day.holidayFor) return "holiday";
  if (day.biometric === "P") return "present";
  if (day.biometric === "A" && toNumber(day.total_classes) > 0) return "absent";
  return "none";
}

// Counts for one month. `month` is 0-11.
export function summarizeMonth(days: AttendanceDay[], year: number, month: number) {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  let present = 0;
  let absent = 0;
  let holidays = 0;

  for (const day of days) {
    if (!day.dateRaw.startsWith(prefix)) continue;
    const status = getDayStatus(day);
    if (status === "present") present++;
    else if (status === "absent") absent++;
    else if (status === "holiday") holidays++;
  }
  return { present, absent, holidays };
}

export type AttendanceLevel = {
  tone: "success" | "warning" | "danger";
  label: string;
};

// 75% is the usual minimum schools ask for.
export function getAttendanceLevel(percentage: number): AttendanceLevel {
  if (percentage >= 75) return { tone: "success", label: "Good attendance" };
  if (percentage >= 60) return { tone: "warning", label: "Attendance needs attention" };
  return { tone: "danger", label: "Attendance is low" };
}