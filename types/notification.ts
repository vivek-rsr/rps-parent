// types/notification.ts
// "AppNotification" avoids clashing with the browser's global Notification.

export interface AppNotification {
  id: number;
  heading: string;
  sub_heading?: string | null;
  description: string;
  read_status: number; // 1 = read, 0 = unread
  sent_at: string;
  icon?: string | null;
  media?: string | null; // attachment (image or PDF)
  image_url?: string | null; // banner image
}

export interface NotificationsPage {
  notifications: AppNotification[];
  hasMore: boolean;
  nextCursor: number | null;
  total?: number;
  unread_count?: number;
}