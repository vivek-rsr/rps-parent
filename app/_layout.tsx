import "../global.css";
import { OfflineBanner, ToastProvider, useToast } from "@/components/ui";
import ApiService from "@/services/ApiService";
import { resetToLogin } from "@/utils/navigation";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { View } from "react-native";

// Keep the native splash visible until our own splash screen has mounted.
SplashScreen.preventAutoHideAsync().catch(() => {});

function AppShell() {
  const router = useRouter();
  const toast = useToast();

  // If the server ever rejects the session, send the parent back to login.
  useEffect(() => {
    return ApiService.onSessionExpired(() => {
      toast.show("Your session has ended. Please log in again.", "info");
      resetToLogin(router);
    });
  }, [router, toast]);

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
      <OfflineBanner />
    </View>
  );
}

export default function RootLayout() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}