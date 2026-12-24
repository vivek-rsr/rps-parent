// utils/calendar.ts
// Date helpers for the attendance calendar and the timetable week strip.
// Everything uses the phone's local date, never UTC, so a check made late
// at night in India still lands on the right day.

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Weeks start on Monday.
export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const pad = (value: number) => String(value).padStart(2, "0");

// "2026-11-18"
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

// The Monday of the week containing `date`.
export function startOfWeek(date: Date): Date {
  const offset = (date.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
  return addDays(date, -offset);
}

export type MonthCell = { day: number; key: string } | null;

// Cells for a month calendar, Monday first. `month` is 0-11. Empty cells are
// null, and the list always fills whole weeks of 7.
export function buildMonthGrid(year: number, month: number): MonthCell[] {
  const leading = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: MonthCell[] = Array(leading).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ day, key: `${year}-${pad(month + 1)}-${pad(day)}` });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function monthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month]} ${year}`;
}

// A month as one number (year * 12 + month), handy for comparing and clamping.
export function monthIndexOf(key?: string | null): number | null {
  const match = /^(\d{4})-(\d{2})/.exec(key ?? "");
  return match ? Number(match[1]) * 12 + (Number(match[2]) - 1) : null;
}

export function clampMonthIndex(
  index: number,
  min: number | null,
  max: number | null
): number {
  let result = index;
  if (min !== null && result < min) result = min;
  if (max !== null && result > max) result = max;
  return result;
}

// "09:30:00" -> 570. Unreadable values sort last.
export function timeToMinutes(value?: string | null): number {
  const match = /^(\d{1,2}):(\d{2})/.exec(value ?? "");
  return match
    ? Number(match[1]) * 60 + Number(match[2])
    : Number.MAX_SAFE_INTEGER;
}

// "16 – 22 Nov" or "30 Nov – 6 Dec"
export function weekRangeLabel(weekStart: Date): string {
  const end = addDays(weekStart, 6);
  if (weekStart.getMonth() === end.getMonth()) {
    return `${weekStart.getDate()} \u2013 ${end.getDate()} ${SHORT_MONTHS[end.getMonth()]}`;
  }
  return `${weekStart.getDate()} ${SHORT_MONTHS[weekStart.getMonth()]} \u2013 ${end.getDate()} ${SHORT_MONTHS[end.getMonth()]}`;
}

// "Wednesday, 18 November 2026"
export function formatLongDate(key: string): string {
  const date = parseDateKey(key);
  if (Number.isNaN(date.getTime())) return key;
  return `${WEEKDAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}