// utils/homework.ts

import type {
  Homework,
  HomeworkAttachment,
  HomeworkStatus,
} from "@/types/homework";
import { parseDateKey, toDateKey } from "@/utils/calendar";
import { formatFileSize, formatTime } from "@/utils/format";

export type HomeworkFilter = "All" | HomeworkStatus;

// Homework is given to a whole class and the server does not track who has
// finished it, so there is no "completed". The status comes from the due date.
export function getHomeworkStatus(
  item: Homework,
  todayKey: string = toDateKey(new Date())
): HomeworkStatus {
  if (!item.dueDate) return "No due date";
  return item.dueDate < todayKey ? "Past due" : "Upcoming";
}

function daysBetween(fromKey: string, toKey: string): number {
  const ms = parseDateKey(toKey).getTime() - parseDateKey(fromKey).getTime();
  return Math.round(ms / 86400000);
}

// "Due today", "Due tomorrow", "Due in 3 days", "Due yesterday", "Due 4 days ago"
export function getDueLabel(
  item: Homework,
  todayKey: string = toDateKey(new Date())
): string {
  if (!item.dueDate) return "No due date";

  const days = daysBetween(todayKey, item.dueDate);
  if (Number.isNaN(days)) return "";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days > 1) return `Due in ${days} days`;
  return days === -1 ? "Due yesterday" : `Due ${-days} days ago`;
}

export function countByStatus(
  list: Homework[],
  todayKey: string = toDateKey(new Date())
): Record<HomeworkStatus, number> {
  const counts: Record<HomeworkStatus, number> = {
    Upcoming: 0,
    "Past due": 0,
    "No due date": 0,
  };
  for (const item of list) counts[getHomeworkStatus(item, todayKey)]++;
  return counts;
}

// What a parent needs first: homework that is coming due (soonest first),
// then homework without a due date (newest first), then past homework
// (most recent first).
export function sortHomework(
  list: Homework[],
  todayKey: string = toDateKey(new Date())
): Homework[] {
  const upcoming = list
    .filter((item) => getHomeworkStatus(item, todayKey) === "Upcoming")
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  const open = list
    .filter((item) => getHomeworkStatus(item, todayKey) === "No due date")
    .sort((a, b) => b.assignedDate.localeCompare(a.assignedDate));
  const past = list
    .filter((item) => getHomeworkStatus(item, todayKey) === "Past due")
    .sort((a, b) => (b.dueDate ?? "").localeCompare(a.dueDate ?? ""));
  return [...upcoming, ...open, ...past];
}

export function getSubjects(list: Homework[]): string[] {
  return Array.from(new Set(list.map((item) => item.subject))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function filterHomework(
  list: Homework[],
  filter: HomeworkFilter,
  query: string,
  subject: string | null,
  todayKey: string = toDateKey(new Date())
): Homework[] {
  const needle = query.trim().toLowerCase();

  return list.filter((item) => {
    if (filter !== "All" && getHomeworkStatus(item, todayKey) !== filter) return false;
    if (subject && item.subject !== subject) return false;
    if (!needle) return true;
    return [item.title, item.subject, item.teacher, item.description].some((text) =>
      text.toLowerCase().includes(needle)
    );
  });
}

// "Lecture 3 · 10:00 AM - 10:45 AM", or whatever part is known.
export function getLectureLabel(item: Homework): string {
  const time =
    item.timeFrom && item.timeTo
      ? `${formatTime(item.timeFrom)} - ${formatTime(item.timeTo)}`
      : item.timeFrom
      ? formatTime(item.timeFrom)
      : "";
  return [item.lectureNo ? `Lecture ${item.lectureNo}` : "", time]
    .filter(Boolean)
    .join(" · ");
}

const KIND_LABELS = { pdf: "PDF", image: "Image", file: "File" } as const;

// "PDF · 246 KB"
export function formatAttachmentMeta(attachment: HomeworkAttachment): string {
  return [KIND_LABELS[attachment.kind], formatFileSize(attachment.sizeBytes)]
    .filter(Boolean)
    .join(" · ");
}

// Route parameters for the full-screen PDF viewer.
export function getViewerParams(item: Homework, attachment: HomeworkAttachment) {
  return {
    url: attachment.url,
    name: attachment.name,
    title: item.title,
    meta: [item.subject, formatFileSize(attachment.sizeBytes)].filter(Boolean).join(" · "),
  };
}