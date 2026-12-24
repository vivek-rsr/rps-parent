// utils/homework-mapper.ts
// Turns a row of the server's `homework` table into the app's Homework model.

import type {
  AttachmentKind,
  Homework,
  HomeworkAttachment,
  HomeworkAttachmentRow,
  HomeworkRow,
} from "@/types/homework";
import { toDateKey } from "@/utils/calendar";
import { CONFIG } from "@/utils/config";

const MAX_ATTACHMENTS = 5;

// "2026-11-22" as is. A full timestamp such as "2026-11-21T18:30:00.000Z"
// (what a database driver makes of a DATE column) is read in the phone's own
// time zone, so it lands on the school's day. The backend should really send
// plain "YYYY-MM-DD" text.
export function toDateOnly(value?: string | null): string | null {
  if (!value) return null;

  const plain = /^(\d{4}-\d{2}-\d{2})$/.exec(value.trim());
  if (plain) return plain[1];

  const parsed = new Date(value.replace(" ", "T"));
  return Number.isNaN(parsed.getTime()) ? null : toDateKey(parsed);
}

function isTrue(value: unknown): boolean {
  return value === true || value === 1 || value === "1";
}

// The JSON column may arrive as an array or as text.
function parseAttachmentRows(raw: HomeworkRow["attachments"]): HomeworkAttachmentRow[] {
  let value: unknown = raw;

  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? (value as HomeworkAttachmentRow[]) : [];
}

function kindOf(row: HomeworkAttachmentRow): AttachmentKind {
  const kind = (row.kind ?? "").toLowerCase();
  const mime = (row.mime_type ?? "").toLowerCase();
  const name = (row.original_name || row.file_name || "").toLowerCase();

  if (kind === "image" || mime.startsWith("image/") || /\.(jpe?g|png|gif|webp)$/.test(name)) {
    return "image";
  }
  if (kind === "pdf" || mime === "application/pdf" || name.endsWith(".pdf")) {
    return "pdf";
  }
  return "file";
}

// The table stores only the file name. A full web address is used as is;
// otherwise the files' base address is put in front. Without one, the file
// cannot be opened yet ("").
export function buildAttachmentUrl(fileName: string): string {
  if (/^https?:\/\//i.test(fileName)) return fileName;
  if (!CONFIG.HOMEWORK_FILES_BASE_URL) return "";
  return `${CONFIG.HOMEWORK_FILES_BASE_URL}${encodeURIComponent(fileName)}`;
}

function toAttachment(row: HomeworkAttachmentRow): HomeworkAttachment {
  const size = Number(row.size);

  return {
    url: buildAttachmentUrl(row.file_name),
    name: row.original_name || row.file_name,
    storedName: row.file_name,
    mimeType: row.mime_type ?? "",
    kind: kindOf(row),
    sizeBytes: Number.isFinite(size) && size > 0 ? size : null,
  };
}

// null for homework the teacher has switched off, or an unusable row.
export function normalizeHomework(row: HomeworkRow): Homework | null {
  if (!row || row.id === undefined || !row.title) return null;
  if (row.is_active !== undefined && row.is_active !== null && !isTrue(row.is_active)) {
    return null;
  }

  const assignedDate = toDateOnly(row.assigned_date);
  if (!assignedDate) return null;

  return {
    id: Number(row.id),
    title: row.title.trim(),
    description: (row.description ?? "").trim(),
    subject: row.subject_name?.trim() || "General",
    subjectType: row.subject_type?.trim() || null,
    teacher: row.teacher_name?.trim() || "",
    group: row.section_id?.trim() || null,
    lectureNo: row.lecture_no ?? null,
    timeFrom: row.time_from ?? null,
    timeTo: row.time_to ?? null,
    isEngagement: isTrue(row.is_engagement),
    assignedDate,
    dueDate: toDateOnly(row.due_date),
    attachments: parseAttachmentRows(row.attachments)
      .filter((item) => item && item.file_name)
      .slice(0, MAX_ATTACHMENTS)
      .map(toAttachment),
  };
}