import { useToast } from "@/components/ui";
import { Colors } from "@/constants/theme";
import * as WebBrowser from "expo-web-browser";
import { useCallback } from "react";
import { Linking } from "react-native";

export function useOpenLink() {
  const toast = useToast();

  // Web pages open in an in-app browser sheet.
  const openWeb = useCallback(
    async (url: string) => {
      try {
        await WebBrowser.openBrowserAsync(url, {
          toolbarColor: Colors.primary,
          controlsColor: "#FFFFFF",
        });
      } catch {
        toast.show("Could not open the link", "error");
      }
    },
    [toast]
  );

  // tel:, mailto: and similar links go to the matching app.
  const openExternal = useCallback(
    async (url: string) => {
      try {
        await Linking.openURL(url);
      } catch {
        toast.show("Could not open the link", "error");
      }
    },
    [toast]
  );

  return { openWeb, openExternal };
}