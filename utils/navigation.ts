// utils/navigation.ts

import type { useRouter } from "expo-router";

export type AppRouter = ReturnType<typeof useRouter>;

export function resetToHome(router: AppRouter) {
  if (router.canDismiss()) router.dismissAll();
  router.replace("/home");
}

export function resetToLogin(router: AppRouter) {
  if (router.canDismiss()) router.dismissAll();
  router.replace("/login");
}

export function resetToWelcome(router: AppRouter, mobile: string) {
  if (router.canDismiss()) router.dismissAll();
  router.replace({ pathname: "/welcome", params: { mobile } });
}