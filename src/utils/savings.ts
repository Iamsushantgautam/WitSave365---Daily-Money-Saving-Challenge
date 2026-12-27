import type { ChallengeRecord, ChallengeType } from '@/types';

export interface ChallengeCalculationInput {
  type: ChallengeType;
  duration: number;
  startingAmount: number; // integer paise
  dailyIncrement: number; // integer paise
  fixedAmount: number; // integer paise
  targetAmount: number; // integer paise
}

function safeNonNegativeInt(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value);
}

function safeDuration(duration: number): number {
  if (!Number.isFinite(duration) || duration < 1) return 0;
  return Math.floor(duration);
}

/**
 * Arithmetic series sum for incremental savings:
 * total = duration / 2 * (2 * startingAmount + (duration - 1) * increment)
 */
export function calculateIncrementalTotal(
  duration: number,
  startingAmount: number,
  dailyIncrement: number
): number {
  const n = safeDuration(duration);
  const start = safeNonNegativeInt(startingAmount);
  const inc = safeNonNegativeInt(dailyIncrement);
  if (n === 0) return 0;
  return Math.round((n * (2 * start + (n - 1) * inc)) / 2);
}

/**
 * Daily target for an incremental challenge on 1-based day index.
 * dailyTarget = startingAmount + (day - 1) * increment
 */
export function calculateIncrementalDailyTarget(
  dayNumber: number,
  startingAmount: number,
  dailyIncrement: number
): number {
  if (dayNumber < 1) return 0;
  const start = safeNonNegativeInt(startingAmount);
  const inc = safeNonNegativeInt(dailyIncrement);
  return start + (Math.floor(dayNumber) - 1) * inc;
}

/**
 * Total for a fixed daily saving challenge.
 * total = dailyAmount * duration
 */
export function calculateFixedTotal(duration: number, fixedAmount: number): number {
  return safeDuration(duration) * safeNonNegativeInt(fixedAmount);
}

/**
 * Daily target for a reverse challenge (highest on Day 1, decreasing to startingAmount).
 */
export function calculateReverseDailyTarget(
  dayNumber: number,
  duration: number,
  startingAmount: number,
  dailyIncrement: number
): number {
  const n = safeDuration(duration);
  if (n === 0 || dayNumber < 1 || dayNumber > n) return 0;
  const start = safeNonNegativeInt(startingAmount);
  const inc = safeNonNegativeInt(dailyIncrement);
  const invertedDay = n - Math.floor(dayNumber) + 1;
  return start + (invertedDay - 1) * inc;
}

/**
 * Daily target for a goal-based challenge, distributing paise evenly
 * with any remainder placed on the final day so the sum matches the exact target.
 */
export function calculateGoalBasedDailyTarget(
  dayNumber: number,
  duration: number,
  targetAmount: number
): number {
  const n = safeDuration(duration);
  const target = safeNonNegativeInt(targetAmount);
  if (n === 0 || target === 0 || dayNumber < 1 || dayNumber > n) return 0;
  const base = Math.floor(target / n);
  const remainder = target - base * n;
  return Math.floor(dayNumber) === n ? base + remainder : base;
}

/**
 * Compute expected daily target (integer paise) for any challenge type and day number.
 */
export function getDailyTargetPaise(
  input: ChallengeCalculationInput,
  dayNumber: number
): number {
  const n = safeDuration(input.duration);
  if (n === 0 || dayNumber < 1 || dayNumber > n) return 0;

  switch (input.type) {
    case 'incremental':
    case 'custom_incremental':
      return calculateIncrementalDailyTarget(
        dayNumber,
        input.startingAmount,
        input.dailyIncrement
      );
    case 'reverse':
      return calculateReverseDailyTarget(
        dayNumber,
        n,
        input.startingAmount,
        input.dailyIncrement
      );
    case 'fixed':
      return safeNonNegativeInt(input.fixedAmount);
    case 'goal_based':
      return calculateGoalBasedDailyTarget(dayNumber, n, input.targetAmount);
    case 'flexible':
      return 0;
    default:
      return 0;
  }
}

/**
 * Compute the canonical total target (integer paise) for a challenge configuration.
 */
export function calculateChallengeTotalTarget(input: ChallengeCalculationInput): number {
  switch (input.type) {
    case 'incremental':
    case 'custom_incremental':
    case 'reverse':
      return calculateIncrementalTotal(
        input.duration,
        input.startingAmount,
        input.dailyIncrement
      );
    case 'fixed':
      return calculateFixedTotal(input.duration, input.fixedAmount);
    case 'goal_based':
    case 'flexible':
      return safeNonNegativeInt(input.targetAmount);
    default:
      return 0;
  }
}

/**
 * Compute completion percentage safely (guards against zero target).
 */
export function calculateCompletionPercentage(
  actualPaise: number,
  targetPaise: number
): number {
  const actual = safeNonNegativeInt(actualPaise);
  const target = safeNonNegativeInt(targetPaise);
  if (target === 0) return actual > 0 ? 100 : 0;
  return Number(((actual / target) * 100).toFixed(2));
}

/**
 * Compute remaining savings safely: max(0, target - actual).
 */
export function calculateRemainingPaise(
  actualPaise: number,
  targetPaise: number
): number {
  const actual = safeNonNegativeInt(actualPaise);
  const target = safeNonNegativeInt(targetPaise);
  return Math.max(0, target - actual);
}

/**
 * Derive default preview stats for a challenge configuration before saving.
 */
export function getChallengePreview(input: ChallengeCalculationInput) {
  const totalTarget = calculateChallengeTotalTarget(input);
  const n = safeDuration(input.duration);
  const day1 = getDailyTargetPaise(input, 1);
  const lastDay = n > 0 ? getDailyTargetPaise(input, n) : 0;
  const averageDaily = n > 0 ? Math.round(totalTarget / n) : 0;

  return {
    totalTarget,
    day1,
    lastDay,
    averageDaily,
  };
}

/**
 * Helper to create a ChallengeCalculationInput from a ChallengeRecord.
 */
export function challengeToCalcInput(c: ChallengeRecord): ChallengeCalculationInput {
  return {
    type: c.type,
    duration: c.duration,
    startingAmount: c.startingAmount,
    dailyIncrement: c.dailyIncrement,
    fixedAmount: c.fixedAmount,
    targetAmount: c.targetAmount,
  };
}
