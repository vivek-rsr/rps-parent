// utils/pendingLogin.ts
// Holds the short-lived "temp token" and the list of children between the
// OTP screen and the child-selection screen. It lives in memory only, so it
// never ends up in route params, the URL or AsyncStorage. If the app is
// closed in between, the parent simply logs in again.

import type { StudentSummary } from "@/types/auth";

type PendingLogin = {
  tempToken: string;
  students: StudentSummary[];
  mobile: string;
};

let pending: PendingLogin | null = null;

export function setPendingLogin(value: PendingLogin) {
  pending = value;
}

export function getPendingLogin(): PendingLogin | null {
  return pending;
}

export function clearPendingLogin() {
  pending = null;
}