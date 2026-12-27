import type {
  ChallengeRecord,
  ChallengeSummaryStats,
  ComputedDayItem,
  CurrencyCode,
  MilestoneItem,
  MonthlySummaryItem,
  SavingDayStatus,
  SavingsDayEntry,
} from '@/types';
import { formatCurrency } from '@/utils/currency';
import {
  addDaysToDateString,
  formatMonthLabel,
  getMonthId,
  getTodayInTimezone,
} from '@/utils/dates';
import {
  calculateCompletionPercentage,
  calculateRemainingPaise,
  challengeToCalcInput,
  getDailyTargetPaise,
} from '@/utils/savings';

/**
 * Determine a day's saving status purely from target, actual saved, date position,
 * and whether the challenge is flexible/paused.
 */
export function computeDayStatus(params: {
  actualAmount: number;
  targetAmount: number;
  date: string;
  today: string;
  isFlexible: boolean;
  isPaused: boolean;
}): SavingDayStatus {
  const { actualAmount, targetAmount, date, today, isFlexible, isPaused } = params;
  const actual = Math.max(0, Math.round(actualAmount));
  const target = Math.max(0, Math.round(targetAmount));

  if (actual > 0) {
    if (isFlexible || target === 0) return 'completed';
    if (actual > target) return 'extra';
    if (actual === target) return 'completed';
    return 'partial';
  }

  if (isFlexible || isPaused) return 'pending';
  if (date < today) return 'missed';
  return 'pending';
}

/**
 * Build the complete computed day schedule for a challenge from its definition
 * and persisted savings entries map (keyed by String(dayNumber)).
 */
export function buildChallengeDays(
  challenge: ChallengeRecord,
  entriesByDay: Record<string, SavingsDayEntry>,
  timeZone?: string
): ComputedDayItem[] {
  const today = getTodayInTimezone(timeZone);
  const calcInput = challengeToCalcInput(challenge);
  const isFlexible = challenge.type === 'flexible';
  const isPaused = challenge.status === 'paused';
  const duration = Math.max(0, Math.floor(challenge.duration));

  const items: ComputedDayItem[] = [];
  for (let dayNumber = 1; dayNumber <= duration; dayNumber += 1) {
    const date = addDaysToDateString(challenge.startDate, dayNumber - 1);
    const entry = entriesByDay[String(dayNumber)];
    const targetAmount = getDailyTargetPaise(calcInput, dayNumber);
    const actualAmount = entry ? Math.max(0, Math.round(entry.actualAmount)) : 0;
    const remainingAmount =
      isFlexible || targetAmount === 0
        ? 0
        : Math.max(0, targetAmount - actualAmount);
    const extraAmount =
      !isFlexible && targetAmount > 0 && actualAmount > targetAmount
        ? actualAmount - targetAmount
        : 0;
    const status = computeDayStatus({
      actualAmount,
      targetAmount,
      date,
      today,
      isFlexible,
      isPaused,
    });

    items.push({
      dayNumber,
      date,
      monthId: getMonthId(date),
      targetAmount,
      actualAmount,
      remainingAmount,
      extraAmount,
      status,
      note: entry?.note ?? '',
      isToday: date === today,
      isPast: date < today,
      isFuture: date > today,
    });
  }
  return items;
}

/**
 * Calculate current and longest saving streaks from computed day items.
 * A day qualifies for a streak when it has positive savings saved (completed, extra, or partial).
 * For the current streak, if today is not yet saved, we gracefully count up to yesterday.
 */
export function calculateStreaks(days: ComputedDayItem[]): {
  currentStreak: number;
  longestStreak: number;
} {
  let longest = 0;
  let running = 0;

  for (const day of days) {
    if (day.actualAmount > 0) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  // Locate anchor index for current streak: today if present, else last past day
  const todayIdx = days.findIndex((d) => d.isToday);
  let startIdx = todayIdx;
  if (startIdx === -1) {
    for (let i = days.length - 1; i >= 0; i -= 1) {
      if (days[i]!.isPast) {
        startIdx = i;
        break;
      }
    }
  }

  let current = 0;
  if (startIdx !== -1) {
    // If today has not been logged yet, allow the streak to continue from yesterday
    if (days[startIdx]!.isToday && days[startIdx]!.actualAmount === 0) {
      startIdx -= 1;
    }
    for (let i = startIdx; i >= 0; i -= 1) {
      if (days[i]!.actualAmount > 0) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreak: current, longestStreak: longest };
}

/**
 * Summarize a challenge's progress, counts, streaks, and today's target.
 */
export function computeChallengeSummary(
  challenge: ChallengeRecord,
  days: ComputedDayItem[]
): ChallengeSummaryStats {
  let totalSaved = 0;
  let completedDays = 0;
  let partialDays = 0;
  let extraDays = 0;
  let missedDays = 0;
  let pendingDays = 0;
  let daysWithSaving = 0;

  for (const day of days) {
    totalSaved += day.actualAmount;
    if (day.actualAmount > 0) daysWithSaving += 1;

    switch (day.status) {
      case 'completed':
        completedDays += 1;
        break;
      case 'extra':
        extraDays += 1;
        break;
      case 'partial':
        partialDays += 1;
        break;
      case 'missed':
        missedDays += 1;
        break;
      case 'pending':
        pendingDays += 1;
        break;
    }
  }

  const targetAmount = challenge.targetAmount;
  const remainingAmount = calculateRemainingPaise(totalSaved, targetAmount);
  const completionPercent = calculateCompletionPercentage(totalSaved, targetAmount);
  const { currentStreak, longestStreak } = calculateStreaks(days);
  const averageDailySaved =
    daysWithSaving > 0 ? Math.round(totalSaved / daysWithSaving) : 0;
  const todayItem = days.find((d) => d.isToday) ?? null;

  return {
    totalSaved,
    targetAmount,
    remainingAmount,
    completionPercent,
    completedDays,
    partialDays,
    extraDays,
    missedDays,
    pendingDays,
    currentStreak,
    longestStreak,
    averageDailySaved,
    todayItem,
  };
}

/**
 * Group computed challenge days into monthly rollups for reports and charts.
 */
export function computeMonthlySummaries(days: ComputedDayItem[]): MonthlySummaryItem[] {
  const map = new Map<string, MonthlySummaryItem>();

  for (const day of days) {
    let bucket = map.get(day.monthId);
    if (!bucket) {
      bucket = {
        monthId: day.monthId,
        label: formatMonthLabel(day.monthId),
        targetAmount: 0,
        actualAmount: 0,
        completedDays: 0,
        missedDays: 0,
        partialDays: 0,
        totalDays: 0,
        completionPercent: 0,
      };
      map.set(day.monthId, bucket);
    }

    bucket.targetAmount += day.targetAmount;
    bucket.actualAmount += day.actualAmount;
    bucket.totalDays += 1;

    if (day.status === 'completed' || day.status === 'extra') {
      bucket.completedDays += 1;
    } else if (day.status === 'partial') {
      bucket.partialDays += 1;
    } else if (day.status === 'missed') {
      bucket.missedDays += 1;
    }
  }

  return Array.from(map.values()).map((item) => ({
    ...item,
    completionPercent: calculateCompletionPercentage(item.actualAmount, item.targetAmount),
  }));
}

/**
 * Dynamically derive milestones from actual savings stats.
 */
export function computeMilestones(
  summary: ChallengeSummaryStats,
  currency: CurrencyCode = 'INR'
): MilestoneItem[] {
  const savedDays = summary.completedDays + summary.extraDays + summary.partialDays;
  const pct = summary.completionPercent;
  const bestStreak = summary.longestStreak;

  const progressMilestone = (targetPct: number): MilestoneItem => ({
    id: `progress-${targetPct}`,
    title: `${targetPct}% target achieved`,
    description:
      summary.targetAmount > 0
        ? `Reach ${formatCurrency(Math.round((summary.targetAmount * targetPct) / 100), currency)} in total savings.`
        : `Reach ${targetPct}% of your challenge target.`,
    category: 'progress',
    achieved: summary.targetAmount > 0 && pct >= targetPct,
    progress: summary.targetAmount > 0 ? Math.min(100, Math.round((pct / targetPct) * 100)) : 0,
    targetLabel: `${targetPct}%`,
    currentLabel: `${Math.min(100, pct).toFixed(1)}%`,
  });

  const streakMilestone = (daysTarget: number): MilestoneItem => ({
    id: `streak-${daysTarget}`,
    title: `${daysTarget}-day streak`,
    description: `Log savings for ${daysTarget} consecutive days.`,
    category: 'streak',
    achieved: bestStreak >= daysTarget,
    progress: Math.min(100, Math.round((bestStreak / daysTarget) * 100)),
    targetLabel: `${daysTarget} days`,
    currentLabel: `${bestStreak} ${bestStreak === 1 ? 'day' : 'days'}`,
  });

  const amountThresholds = [100000, 500000, 1000000, 2500000, 5000000]; // ₹1k, ₹5k, ₹10k, ₹25k, ₹50k
  const amountMilestones: MilestoneItem[] = amountThresholds
    .filter((paise) => summary.targetAmount === 0 || paise <= summary.targetAmount)
    .map((paise) => ({
      id: `amount-${paise}`,
      title: `Saved ${formatCurrency(paise, currency)}`,
      description: `Cumulative challenge savings reach ${formatCurrency(paise, currency)}.`,
      category: 'amount',
      achieved: summary.totalSaved >= paise,
      progress: Math.min(100, Math.round((summary.totalSaved / paise) * 100)),
      targetLabel: formatCurrency(paise, currency),
      currentLabel: formatCurrency(summary.totalSaved, currency),
    }));

  return [
    {
      id: 'first-saving',
      title: 'First saving',
      description: 'Record your very first daily saving entry in this challenge.',
      category: 'habit',
      achieved: savedDays >= 1,
      progress: savedDays >= 1 ? 100 : 0,
      targetLabel: '1 day',
      currentLabel: `${savedDays} ${savedDays === 1 ? 'day' : 'days'}`,
    },
    streakMilestone(7),
    streakMilestone(30),
    streakMilestone(100),
    progressMilestone(25),
    progressMilestone(50),
    progressMilestone(75),
    progressMilestone(100),
    ...amountMilestones,
  ];
}
