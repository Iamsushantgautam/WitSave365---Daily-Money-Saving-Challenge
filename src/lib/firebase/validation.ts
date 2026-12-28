import { APP_CONFIG } from '@/config/app';
import type { ChallengeStatus, ChallengeType } from '@/types';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const VALID_CHALLENGE_TYPES = new Set<ChallengeType>([
  'incremental',
  'fixed',
  'reverse',
  'custom_incremental',
  'goal_based',
  'flexible',
]);

const VALID_CHALLENGE_STATUSES = new Set<ChallengeStatus>([
  'active',
  'paused',
  'completed',
  'archived',
]);

export function assertValidPaise(value: number, fieldName = 'Amount'): number {
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < 0) {
    throw new Error(`APP:${fieldName} must be a non-negative integer in paise.`);
  }
  if (value > APP_CONFIG.maxAmountPaise) {
    throw new Error(`APP:${fieldName} exceeds the maximum allowed limit.`);
  }
  return value;
}

export function isValidIsoDate(dateStr: string): boolean {
  const trimmed = dateStr.trim();
  if (!ISO_DATE_RE.test(trimmed)) return false;
  const parts = trimmed.split('-').map(Number);
  const year = parts[0]!;
  const month = parts[1]!;
  const day = parts[2]!;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

export function assertValidIsoDate(dateStr: string, fieldName = 'Date'): string {
  const trimmed = dateStr.trim();
  if (!ISO_DATE_RE.test(trimmed)) {
    throw new Error(`APP:${fieldName} must use YYYY-MM-DD format.`);
  }
  if (!isValidIsoDate(trimmed)) {
    throw new Error(`APP:${fieldName} is not a valid calendar date.`);
  }
  return trimmed;
}

export function assertValidDayNumber(dayNumber: number): number {
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > APP_CONFIG.maxDurationDays) {
    throw new Error(`APP:Day number must be between 1 and ${APP_CONFIG.maxDurationDays}.`);
  }
  return dayNumber;
}

export function assertValidChallengeFields(input: {
  name: string;
  description?: string | null;
  type: ChallengeType;
  startDate: string;
  duration: number;
  startingAmount: number;
  dailyIncrement: number;
  fixedAmount: number;
  targetAmount: number;
  status?: ChallengeStatus;
}): void {
  const name = input.name.trim();
  if (
    name.length < APP_CONFIG.minChallengeNameLength ||
    name.length > APP_CONFIG.maxChallengeNameLength
  ) {
    throw new Error(
      `APP:Challenge name must be between ${APP_CONFIG.minChallengeNameLength} and ${APP_CONFIG.maxChallengeNameLength} characters.`
    );
  }
  if (
    input.description &&
    input.description.trim().length > APP_CONFIG.maxChallengeDescriptionLength
  ) {
    throw new Error(
      `APP:Description cannot exceed ${APP_CONFIG.maxChallengeDescriptionLength} characters.`
    );
  }
  if (!VALID_CHALLENGE_TYPES.has(input.type)) {
    throw new Error('APP:Invalid challenge type.');
  }
  assertValidIsoDate(input.startDate, 'Start date');
  if (
    !Number.isInteger(input.duration) ||
    input.duration < 1 ||
    input.duration > APP_CONFIG.maxDurationDays
  ) {
    throw new Error(`APP:Duration must be between 1 and ${APP_CONFIG.maxDurationDays} days.`);
  }
  assertValidPaise(input.startingAmount, 'Starting amount');
  assertValidPaise(input.dailyIncrement, 'Daily increment');
  assertValidPaise(input.fixedAmount, 'Fixed amount');
  assertValidPaise(input.targetAmount, 'Target amount');
  if (input.status !== undefined && !VALID_CHALLENGE_STATUSES.has(input.status)) {
    throw new Error('APP:Invalid challenge status.');
  }
}

export function assertValidSavingEntryFields(input: {
  dayNumber: number;
  date: string;
  actualAmount: number;
  note: string;
}): void {
  assertValidDayNumber(input.dayNumber);
  assertValidIsoDate(input.date, 'Entry date');
  assertValidPaise(input.actualAmount, 'Saved amount');
  if (input.note.trim().length > APP_CONFIG.maxNoteLength) {
    throw new Error(`APP:Note cannot exceed ${APP_CONFIG.maxNoteLength} characters.`);
  }
}
