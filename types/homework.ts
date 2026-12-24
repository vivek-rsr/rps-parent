// types/homework.ts
// The app's own homework model, and the shape of a row from the server's
// `homework` table. Homework belongs to a whole class (and optionally one
// practical/tutorial group): the table has no per-student completion, so the
// app has no "completed" state.

export type HomeworkStatus = "Upcoming" | "Past due" | "No due date";

export type AttachmentKind = "pdf" | "image" | "file";

// One entry of the table's `attachments` JSON column (maximum 5 per homework).
export interface HomeworkAttachmentRow {
  file_name: string; // the stored name on the server
  original_name?: string | null; // the name the teacher uploaded
  mime_type?: string | null;
  kind?: string | null;
  size?: number | string | null; // bytes
}

// The columns of the `homework` table that the parent app reads.
export interface HomeworkRow {
  id: number;
  title: string;
  description?: string | null;
  attachments?: string | HomeworkAttachmentRow[] | null; // JSON, maybe as text
  subject_name: string;
  subject_type?: string | null;
  teacher_name: string;
  section_id?: string | null; // practical/tutorial group; null = whole class
  lecture_no?: number | null;
  assigned_date: string; // "2026-11-10"
  time_from?: string | null; // "10:00:00"
  time_to?: string | null;
  is_engagement?: number | boolean | null; // given in a substitute lecture
  due_date?: string | null;
  is_active?: number | boolean | null;
  updated_at?: string | null;
}

export interface HomeworkAttachment {
  url: string; // "" when the file cannot be opened yet
  name: string; // shown to the parent
  storedName: string;
  mimeType: string;
  kind: AttachmentKind;
  sizeBytes: number | null;
}

export interface Homework {
  id: number;
  title: string;
  description: string; // "" when the teacher wrote none
  subject: string;
  subjectType: string | null;
  teacher: string;
  group: string | null;
  lectureNo: number | null;
  timeFrom: string | null;
  timeTo: string | null;
  isEngagement: boolean;
  assignedDate: string; // "2026-11-10"
  dueDate: string | null; // "2026-11-22"; null = no due date
  attachments: HomeworkAttachment[];
}