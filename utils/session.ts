// utils/session.ts
// Remembers which child the parent is currently viewing, and tells screens
// when the parent switches to a different child.

import type { StudentSummary } from "@/types/auth";
import { STORAGE_KEYS, storage } from "@/utils/storage";

type ChildChangeListener = (student: StudentSummary) => void;

const listeners = new Set<ChildChangeListener>();

// Screens that show child data subscribe here and reload when it fires.
export function onChildChanged(listener: ChildChangeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// `silent` saves without notifying (used when the dashboard only refreshes
// the stored details of the child that is already selected).
export async function saveSelectedStudent(
  student: StudentSummary,
  options: { silent?: boolean } = {}
) {
  const previousId = await storage.get(STORAGE_KEYS.selectedStudentId);

  await storage.setJSON(STORAGE_KEYS.user, student);
  await storage.set(STORAGE_KEYS.selectedStudentId, String(student.id));

  if (
    !options.silent &&
    previousId !== null &&
    previousId !== String(student.id)
  ) {
    listeners.forEach((listener) => listener(student));
  }
}

export function getSelectedStudent(): Promise<StudentSummary | null> {
  return storage.getJSON<StudentSummary>(STORAGE_KEYS.user);
}