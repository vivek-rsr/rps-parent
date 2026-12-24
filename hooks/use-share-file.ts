import { useToast } from "@/components/ui";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useCallback, useState } from "react";

// Downloads a file to the app's cache and opens the system share sheet, from
// where it can be saved to Files or Drive, or sent to someone.
export function useShareFile() {
  const toast = useToast();
  const [sharing, setSharing] = useState(false);

  const shareFile = useCallback(
    async (url: string, fileName: string, mimeType = "application/pdf") => {
      if (sharing) return;
      setSharing(true);
      try {
        if (!(await Sharing.isAvailableAsync())) {
          toast.show("Sharing is not available on this device", "error");
          return;
        }

        const safeName = fileName.replace(/[^\w.\- ]/g, "_");
        const target = `${FileSystem.cacheDirectory ?? ""}${safeName}`;
        const result = await FileSystem.downloadAsync(url, target);
        if (result.status !== 200) {
          throw new Error(`Download failed (${result.status})`);
        }

        await Sharing.shareAsync(result.uri, { mimeType, dialogTitle: fileName });
      } catch {
        toast.show("Could not download the file. Please try again.", "error");
      } finally {
        setSharing(false);
      }
    },
    [sharing, toast]
  );

  return { shareFile, sharing };
}