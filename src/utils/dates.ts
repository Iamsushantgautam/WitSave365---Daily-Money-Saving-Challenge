import { addDays, differenceInCalendarDays, format, isValid, parse } from 'date-fns';

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parse a date-only string ("YYYY-MM-DD") into a local midnight Date.
 * Avoids UTC offset shifting that occurs with `new Date("YYYY-MM-DD")`.
 */
export function parseDateOnly(dateStr: string): Date {
  const match = DATE_ONLY_REGEX.exec(dateStr.trim());
  if (!match) return new Date(NaN);
  const parsed = parse(dateStr.trim(), 'yyyy-MM-dd', new Date(2000, 0, 1));
  return isValid(parsed) ? parsed : new Date(NaN);
}

/**
 * Format a Date object as date-only "YYYY-MM-DD".
 */
export function formatDateOnly(date: Date): string {
  if (!isValid(date)) return '';
  return format(date, 'yyyy-MM-dd');
}

/**
 * Get today's date-only string ("YYYY-MM-DD") in the user's chosen IANA timezone.
 */
export function getTodayInTimezone(timeZone?: string): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to local clock if an invalid timezone string is supplied
  }
  return formatDateOnly(new Date());
}

/**
 * Add calendar days to a "YYYY-MM-DD" date string safely across DST and leap years.
 */
export function addDaysToDateString(dateStr: string, days: number): string {
  const d = parseDateOnly(dateStr);
  if (!isValid(d)) return '';
  return formatDateOnly(addDays(d, days));
}

/**
 * Calendar day difference between two "YYYY-MM-DD" strings: (b - a).
 */
export function diffDateStrings(a: string, b: string): number {
  const da = parseDateOnly(a);
  const db = parseDateOnly(b);
  if (!isValid(da) || !isValid(db)) return 0;
  return differenceInCalendarDays(db, da);
}

/**
 * Return the month bucket identifier ("YYYY-MM") for a date-only string.
 */
export function getMonthId(dateStr: string): string {
  return dateStr.slice(0, 7);
}

/**
 * Format "YYYY-MM-DD" for compact UI display (e.g. "12 Jan 2027").
 */
export function formatDisplayDate(dateStr: string, pattern = 'dd MMM yyyy'): string {
  const d = parseDateOnly(dateStr);
  if (!isValid(d)) return dateStr;
  return format(d, pattern);
}

/**
 * Format "YYYY-MM" into readable month label (e.g. "Jan 2027").
 */
export function formatMonthLabel(monthId: string, pattern = 'MMM yyyy'): string {
  const d = parseDateOnly(`${monthId}-01`);
  if (!isValid(d)) return monthId;
  return format(d, pattern);
}

/**
 * Check if a given year is a leap year.
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Compute inclusive duration in days between start and end date strings.
 */
export function computeInclusiveDuration(startDate: string, endDate: string): number {
  const diff = diffDateStrings(startDate, endDate);
  return diff >= 0 ? diff + 1 : 0;
}

/**
 * Collect all unique month IDs ("YYYY-MM") spanned by a challenge.
 */
export function getChallengeMonthIds(startDate: string, duration: number): string[] {
  const safeDuration = Math.max(0, Math.floor(duration));
  const ids = new Set<string>();
  for (let i = 0; i < safeDuration; i += 1) {
    ids.add(getMonthId(addDaysToDateString(startDate, i)));
  }
  return Array.from(ids);
}

/**
 * Detect the browser's current IANA timezone, defaulting to Asia/Kolkata.
 */
export function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}
