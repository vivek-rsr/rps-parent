// utils/format.ts

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const GENDERS: Record<string, string> = { "1": "Male", "2": "Female", "3": "Other" };

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// "VIVEK KUMAR SAHU" -> "Vivek Kumar Sahu"
export function toTitleCase(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// "09:30:00" or "9:30" -> "9:30 AM". Anything else is returned unchanged,
// in case the server already sends a formatted time.
export function formatTime(value?: string | null): string {
  if (!value) return "";
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value.trim());
  if (!match) return value;

  const hours = Number(match[1]);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hours12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hours12}:${match[2]} ${suffix}`;
}

// "2026-10-10" (or a full ISO date) -> "10 Oct 2026". Empty if unreadable.
export function formatDate(value?: string | null): string {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) {
    return `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return `${parsed.getDate()} ${MONTHS[parsed.getMonth()]} ${parsed.getFullYear()}`;
}

// "Wed, 18 Nov"
export function formatToday(now: Date = new Date()): string {
  return `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]}`;
}

// ("2026-10-10", "18:00:00") -> "10 Oct 2026 · 6:00 PM"
export function formatEventDate(date: string, time?: string | null): string {
  const day = formatDate(date) || date;
  const at = formatTime(time);
  return at ? `${day} · ${at}` : day;
}

// The backend stores gender as 1 / 2 / 3.
export function genderLabel(value?: string | number | null): string {
  const text = value == null ? "" : String(value).trim();
  return GENDERS[text] ?? text;
}

// Server timestamps like "2026-11-18 10:30:00" have no "T"; add it so every
// JS engine reads them the same way.
function parseServerDate(value: string): Date {
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(value)
    ? value.replace(" ", "T")
    : value;
  return new Date(normalized);
}

// "Just now", "5m ago", "3h ago", "Yesterday", "4d ago", then "10 Oct"
// (with the year if it is not this year).
export function formatRelativeTime(
  value?: string | null,
  now: Date = new Date()
): string {
  if (!value) return "";
  const date = parseServerDate(value);
  if (Number.isNaN(date.getTime())) return "";

  const minutes = Math.floor((now.getTime() - date.getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;

  const base = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === now.getFullYear()
    ? base
    : `${base} ${date.getFullYear()}`;
}

// 251904 -> "246 KB", 1572864 -> "1.5 MB"
export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  const megabytes = bytes / (1024 * 1024);
  return `${megabytes.toFixed(megabytes < 10 ? 1 : 0)} MB`;
}