// utils/notification.ts

import type { IconName } from "@/components/ui";

const ICONS: Record<string, IconName> = {
  default: "bell-outline",
  books: "book-open-variant",
  reminder: "clock-outline",
  alert: "alert-circle-outline",
  message: "message-text-outline",
  achievement: "trophy-outline",
  circular: "file-document-outline",
  test: "clipboard-text-outline",
};

export function getNotificationIcon(icon?: string | null): IconName {
  return ICONS[icon ?? "default"] ?? ICONS.default;
}

export type MediaKind = "image" | "pdf" | "other";

// What an attachment link points to, judged by its file extension.
export function getMediaKind(url?: string | null): MediaKind | null {
  if (!url) return null;
  const path = url.split("?")[0].toLowerCase();
  if (/\.(jpg|jpeg|png|gif|webp|bmp)$/.test(path)) return "image";
  if (path.endsWith(".pdf")) return "pdf";
  return "other";
}