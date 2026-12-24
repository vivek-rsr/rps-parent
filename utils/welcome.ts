// utils/welcome.ts
// The app tour is shown once for each mobile number. Two things remember it:
//  - the server, which knows every phone this number has used, and
//  - this phone, which keeps working when the server cannot be reached.
// Logging out does not clear it, so the tour does not come back.

import ApiService from "@/services/ApiService";
import { STORAGE_KEYS, storage } from "@/utils/storage";

const MAX_REMEMBERED = 20;

async function readSeen(): Promise<string[]> {
  try {
    return (await storage.getJSON<string[]>(STORAGE_KEYS.welcomeSeen)) ?? [];
  } catch {
    return [];
  }
}

async function rememberOnThisPhone(mobile: string): Promise<void> {
  try {
    const seen = await readSeen();
    if (seen.includes(mobile)) return;
    await storage.setJSON(STORAGE_KEYS.welcomeSeen, [...seen, mobile].slice(-MAX_REMEMBERED));
  } catch {
    // Not being able to remember must never break the app.
  }
}

// True only for a number that has never seen the tour. The phone is asked
// first, which also saves a network call for returning parents.
export async function shouldShowTour(mobile: string): Promise<boolean> {
  if ((await readSeen()).includes(mobile)) return false;
  return ApiService.shouldShowWelcome(mobile);
}

// Call the moment the tour is shown, so it can never appear a second time for
// this number, even if the app is closed in the middle of it.
export async function markTourSeen(mobile: string): Promise<void> {
  await rememberOnThisPhone(mobile);
  await ApiService.markWelcomeSeen(mobile); // never throws
}