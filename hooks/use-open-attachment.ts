import { useOpenLink } from "@/hooks/use-open-link";
import type { Homework, HomeworkAttachment } from "@/types/homework";
import { getViewerParams } from "@/utils/homework";
import { useRouter } from "expo-router";
import { useCallback } from "react";

export function useOpenAttachment() {
  const router = useRouter();
  const { openWeb, openExternal } = useOpenLink();

  return useCallback(
    (homework: Homework, attachment: HomeworkAttachment) => {
      if (!attachment.url) return; // the file cannot be opened yet

      if (attachment.kind === "pdf") {
        router.push({
          pathname: "/pdf-viewer",
          params: getViewerParams(homework, attachment),
        });
      } else if (attachment.kind === "image") {
        void openWeb(attachment.url);
      } else {
        void openExternal(attachment.url);
      }
    },
    [router, openWeb, openExternal]
  );
}