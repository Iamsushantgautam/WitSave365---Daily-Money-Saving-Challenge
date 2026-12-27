import { describe, expect, it } from 'vitest';
import {
  buildChallengeDays,
  calculateStreaks,
  computeChallengeSummary,
  computeDayStatus,
} from '@/utils/calculations';
import { fromPaise, parseCurrencyInputToPaise, toPaise } from '@/utils/currency';
import {
  addDaysToDateString,
  computeInclusiveDuration,
  diffDateStrings,
  isLeapYear,
} from '@/utils/dates';
import {
  calculateChallengeTotalTarget,
  calculateCompletionPercentage,
  calculateFixedTotal,
  calculateGoalBasedDailyTarget,
  calculateIncrementalDailyTarget,
  calculateIncrementalTotal,
  calculateRemainingPaise,
  calculateReverseDailyTarget,
} from '@/utils/savings';
import type { ChallengeRecord, SavingsDayEntry } from '@/types';

describe('Currency utilities', () => {
  it('converts rupees to paise without floating point drift', () => {
    expect(toPaise(19.99)).toBe(1999);
    expect(toPaise(0.1 + 0.2)).toBe(30);
    expect(fromPaise(6679500)).toBe(66795);
    expect(toPaise(-5)).toBe(0);
  });

  it('parses formatted currency strings safely', () => {
    expect(parseCurrencyInputToPaise('₹1,250.50')).toBe(125050);
    expect(parseCurrencyInputToPaise('365')).toBe(36500);
    expect(parseCurrencyInputToPaise('0')).toBe(0);
    expect(parseCurrencyInputToPaise('abc')).toBeNull();
    expect(parseCurrencyInputToPaise('-10')).toBeNull();
    expect(parseCurrencyInputToPaise('10.123')).toBeNull();
  });
});

describe('Savings calculations', () => {
  it('calculates the classic 365-day incremental challenge (₹1 to ₹365 = ₹66,795)', () => {
    expect(calculateIncrementalDailyTarget(1, 100, 100)).toBe(100);
    expect(calculateIncrementalDailyTarget(365, 100, 100)).toBe(36500);
    expect(calculateIncrementalTotal(365, 100, 100)).toBe(6679500);
  });

  it('calculates fixed daily challenge total accurately', () => {
    expect(calculateFixedTotal(365, 5000)).toBe(1825000); // ₹18,250
    expect(calculateFixedTotal(30, 10000)).toBe(300000); // ₹3,000
    expect(calculateFixedTotal(0, 5000)).toBe(0);
  });

  it('calculates reverse challenge targets descending to starting amount', () => {
    expect(calculateReverseDailyTarget(1, 365, 100, 100)).toBe(36500);
    expect(calculateReverseDailyTarget(365, 365, 100, 100)).toBe(100);
    const total = calculateChallengeTotalTarget({
      type: 'reverse',
      duration: 365,
      startingAmount: 100,
      dailyIncrement: 100,
      fixedAmount: 0,
      targetAmount: 0,
    });
    expect(total).toBe(6679500);
  });

  it('distributes goal-based daily targets so their sum equals exact target paise', () => {
    const target = 100000; // ₹1,000
    const duration = 3;
    let sum = 0;
    for (let d = 1; d <= duration; d += 1) {
      sum += calculateGoalBasedDailyTarget(d, duration, target);
    }
    expect(sum).toBe(target);
    expect(calculateGoalBasedDailyTarget(1, duration, target)).toBe(33333);
    expect(calculateGoalBasedDailyTarget(3, duration, target)).toBe(33334);
  });

  it('guards against zero targets and calculates remaining safely', () => {
    expect(calculateCompletionPercentage(0, 0)).toBe(0);
    expect(calculateCompletionPercentage(5000, 0)).toBe(100);
    expect(calculateCompletionPercentage(2500, 10000)).toBe(25);
    expect(calculateRemainingPaise(15000, 10000)).toBe(0);
    expect(calculateRemainingPaise(2500, 10000)).toBe(7500);
  });
});

describe('Date utilities and leap years', () => {
  it('identifies leap years properly', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
  });

  it('handles leap day boundaries safely', () => {
    expect(addDaysToDateString('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDaysToDateString('2024-02-28', 2)).toBe('2024-03-01');
    expect(addDaysToDateString('2026-02-28', 1)).toBe('2026-03-01');
    expect(diffDateStrings('2024-02-28', '2024-03-01')).toBe(2);
    expect(computeInclusiveDuration('2027-01-01', '2027-12-31')).toBe(365);
  });
});

describe('Day status, partial/extra savings, and streaks', () => {
  it('classifies completed, partial, extra, missed, and pending statuses', () => {
    expect(
      computeDayStatus({
        actualAmount: 1000,
        targetAmount: 1000,
        date: '2026-12-20',
        today: '2026-12-27',
        isFlexible: false,
        isPaused: false,
      })
    ).toBe('completed');

    expect(
      computeDayStatus({
        actualAmount: 500,
        targetAmount: 1000,
        date: '2026-12-20',
        today: '2026-12-27',
        isFlexible: false,
        isPaused: false,
      })
    ).toBe('partial');

    expect(
      computeDayStatus({
        actualAmount: 1500,
        targetAmount: 1000,
        date: '2026-12-20',
        today: '2026-12-27',
        isFlexible: false,
        isPaused: false,
      })
    ).toBe('extra');

    expect(
      computeDayStatus({
        actualAmount: 0,
        targetAmount: 1000,
        date: '2026-12-20',
        today: '2026-12-27',
        isFlexible: false,
        isPaused: false,
      })
    ).toBe('missed');

    expect(
      computeDayStatus({
        actualAmount: 0,
        targetAmount: 1000,
        date: '2026-12-28',
        today: '2026-12-27',
        isFlexible: false,
        isPaused: false,
      })
    ).toBe('pending');
  });

  it('computes current and longest streaks accurately', () => {
    const challenge: ChallengeRecord = {
      id: 'c1',
      name: 'Test',
      description: null,
      type: 'fixed',
      startDate: '2026-12-20',
      endDate: '2026-12-26',
      duration: 7,
      startingAmount: 0,
      dailyIncrement: 0,
      fixedAmount: 10000,
      targetAmount: 70000,
      status: 'active',
      pausedAt: null,
      totalPausedDays: 0,
    };

    const entries: Record<string, SavingsDayEntry> = {
      '1': { dayNumber: 1, date: '2026-12-20', actualAmount: 10000, note: '', updatedAt: '' },
      '2': { dayNumber: 2, date: '2026-12-21', actualAmount: 10000, note: '', updatedAt: '' },
      '3': { dayNumber: 3, date: '2026-12-22', actualAmount: 15000, note: 'bonus', updatedAt: '' },
      '5': { dayNumber: 5, date: '2026-12-24', actualAmount: 5000, note: 'half', updatedAt: '' },
      '6': { dayNumber: 6, date: '2026-12-25', actualAmount: 10000, note: '', updatedAt: '' },
    };

    const days = buildChallengeDays(challenge, entries, 'UTC');
    const streaks = calculateStreaks(days);
    expect(streaks.longestStreak).toBe(3);

    const summary = computeChallengeSummary(challenge, days);
    expect(summary.totalSaved).toBe(50000);
    expect(summary.remainingAmount).toBe(20000);
    expect(summary.extraDays).toBe(1);
    expect(summary.partialDays).toBe(1);
    expect(summary.completedDays).toBe(3);
  });
});
