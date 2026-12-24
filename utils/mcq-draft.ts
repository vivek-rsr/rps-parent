// utils/mcq-draft.ts
// Keeps an exam in progress on the phone, so a crash, a call or a restart
// does not lose the answers, the time limit or the count of app switches.
// Drafts are kept per child and per test, and are wiped on logout.

import { STORAGE_KEYS, storage } from "@/utils/storage";

export interface McqDraft {
  answers: Record<number, string>;
  marked: number[];
  violations: number;
  endsAt: number | null;
  savedAt: number;
}

type DraftMap = Record<string, McqDraft>;

const MAX_AGE_MS = 2 * 24 * 60 * 60 * 1000;

async function keyFor(testId: string): Promise<string> {
  const studentId = (await storage.get(STORAGE_KEYS.selectedStudentId)) ?? "unknown";
  return `${studentId}:${testId}`;
}

async function readAll(): Promise<DraftMap> {
  return (await storage.getJSON<DraftMap>(STORAGE_KEYS.mcqDrafts)) ?? {};
}

export async function loadDraft(testId: string): Promise<McqDraft | null> {
  const all = await readAll();
  return all[await keyFor(testId)] ?? null;
}

export async function saveDraft(
  testId: string,
  draft: Omit<McqDraft, "savedAt">
): Promise<void> {
  const all = await readAll();
  const now = Date.now();

  // Forget old drafts while we are here.
  for (const key of Object.keys(all)) {
    if (now - all[key].savedAt > MAX_AGE_MS) delete all[key];
  }

  all[await keyFor(testId)] = { ...draft, savedAt: now };
  await storage.setJSON(STORAGE_KEYS.mcqDrafts, all);
}

export async function clearDraft(testId: string): Promise<void> {
  const all = await readAll();
  delete all[await keyFor(testId)];
  await storage.setJSON(STORAGE_KEYS.mcqDrafts, all);
}