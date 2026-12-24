// utils/postLogin.ts

import { CONFIG } from "@/utils/config";
import {
  resetToHome,
  resetToWelcome,
  type AppRouter,
} from "@/utils/navigation";
import { shouldShowTour } from "@/utils/welcome";

// Call this once the tokens are saved. A mobile number sees the app tour only
// the first time it logs in; every later login goes straight Home.
export async function continueAfterLogin(router: AppRouter, mobile: string) {
  // Development only: show the tour on every login, to be able to see it.
  const forced = __DEV__ && CONFIG.DEV_ALWAYS_SHOW_WELCOME;
  const showTour = forced || (await shouldShowTour(mobile));

  if (__DEV__) console.log("[tour]", { forced, showTour });

  if (showTour) {
    resetToWelcome(router, mobile);
  } else {
    resetToHome(router);
  }
}