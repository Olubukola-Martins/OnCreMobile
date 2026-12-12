/**
 * Date formatting used across the app. Hand-rolled (no Intl options) so the
 * output is identical on Hermes/iOS/Android and in tests, e.g. "15 Nov 2026".
 */

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DAY_MS = 24 * 60 * 60 * 1000;

type DateInput = Date | string;

const toDate = (d: DateInput): Date => (typeof d === 'string' ? new Date(d) : d);
const pad2 = (n: number) => String(n).padStart(2, '0');

export function monthShort(d: DateInput): string {
  return MONTHS_SHORT[toDate(d).getMonth()]!;
}

export function monthLong(d: DateInput): string {
  return MONTHS_LONG[toDate(d).getMonth()]!;
}

/** "10:12" (24h). */
export function formatTime(d: DateInput): string {
  const date = toDate(d);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** "12 Nov". */
export function formatDayMonth(d: DateInput): string {
  const date = toDate(d);
  return `${date.getDate()} ${monthShort(date)}`;
}

/** "15 Nov 2026". */
export function formatDate(d: DateInput): string {
  const date = toDate(d);
  return `${formatDayMonth(date)} ${date.getFullYear()}`;
}

/** "15 Nov 2026, 08:40". */
export function formatDateTime(d: DateInput): string {
  return `${formatDate(d)}, ${formatTime(d)}`;
}

/** "17 Nov, 09:30". */
export function formatDayMonthTime(d: DateInput): string {
  return `${formatDayMonth(d)}, ${formatTime(d)}`;
}

/** "Mon". */
export function weekdayShort(d: DateInput): string {
  return WEEKDAYS_SHORT[toDate(d).getDay()]!;
}

export function startOfDay(d: DateInput): Date {
  const date = new Date(toDate(d));
  date.setHours(0, 0, 0, 0);
  return date;
}

export function endOfDay(d: DateInput): Date {
  const date = new Date(toDate(d));
  date.setHours(23, 59, 59, 999);
  return date;
}

export function addDays(d: DateInput, days: number): Date {
  const date = new Date(toDate(d));
  date.setDate(date.getDate() + days);
  return date;
}

/** Whole calendar days between two dates (b - a), ignoring time of day. */
export function daysBetween(a: DateInput, b: DateInput): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY_MS);
}

export function isSameDay(a: DateInput, b: DateInput): boolean {
  return daysBetween(a, b) === 0;
}

/** Local calendar date as "YYYY-MM-DD" (safe to pass through navigation params). */
export function toISODate(d: DateInput): string {
  const date = toDate(d);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Parse "YYYY-MM-DD" as a *local* date (new Date('YYYY-MM-DD') would be UTC). */
export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Monday of the week containing `d`. */
export function startOfWeek(d: DateInput): Date {
  const date = startOfDay(d);
  const offset = (date.getDay() + 6) % 7; // Mon = 0
  return addDays(date, -offset);
}

/**
 * Compact span for a date range:
 *   same month → "1 to 16 Nov 2026"
 *   same year  → "1 Oct to 16 Nov 2026"
 *   otherwise  → "1 Dec 2025 to 16 Jan 2026"
 */
export function formatDateSpan(from: DateInput, to: DateInput): string {
  const a = toDate(from);
  const b = toDate(to);
  if (a.getFullYear() !== b.getFullYear()) {
    return `${formatDate(a)} to ${formatDate(b)}`;
  }
  if (a.getMonth() !== b.getMonth()) {
    return `${formatDayMonth(a)} to ${formatDate(b)}`;
  }
  return `${a.getDate()} to ${formatDate(b)}`;
}

/**
 * Relative label for a list row timestamp:
 *   today / yesterday → "10:12"; within the week → "Mon"; older → "7 Nov".
 */
export function relativeTimeLabel(d: DateInput, now: Date = new Date()): string {
  const diff = daysBetween(d, now);
  if (diff <= 1) {
    return formatTime(d);
  }
  if (diff < 7) {
    return weekdayShort(d);
  }
  return formatDayMonth(d);
}

/**
 * Group heading for a dated list: "Today", "Yesterday", "This week", then one
 * group per calendar week, e.g. "2 Nov to 8 Nov".
 */
export function dayGroupLabel(d: DateInput, now: Date = new Date()): string {
  const diff = daysBetween(d, now);
  if (diff <= 0) {
    return 'Today';
  }
  if (diff === 1) {
    return 'Yesterday';
  }
  if (diff < 7) {
    return 'This week';
  }
  const start = startOfWeek(d);
  return `${formatDayMonth(start)} to ${formatDayMonth(addDays(start, 6))}`;
}
