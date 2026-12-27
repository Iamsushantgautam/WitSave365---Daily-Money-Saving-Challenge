export type ThemePreference = 'light' | 'dark' | 'system';

export type ChallengeType =
  | 'incremental'
  | 'fixed'
  | 'reverse'
  | 'custom_incremental'
  | 'goal_based'
  | 'flexible';

export type ChallengeStatus = 'active' | 'paused' | 'completed' | 'archived';

export type SavingDayStatus =
  | 'pending'
  | 'completed'
  | 'partial'
  | 'missed'
  | 'extra';

export type SyncState =
  | 'idle'
  | 'loading'
  | 'saving'
  | 'saved'
  | 'offline'
  | 'pending'
  | 'error';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface UserRootProfile {
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserAppPreferences {
  currency: CurrencyCode;
  timezone: string;
  theme: ThemePreference;
  onboardingCompleted: boolean;
  offlinePersistenceEnabled?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChallengeRecord {
  id: string;
  name: string;
  description: string | null;
  type: ChallengeType;
  startDate: string; // YYYY-MM-DD
  endDate: string | null; // YYYY-MM-DD
  duration: number; // days (1..3650)
  startingAmount: number; // integer paise (minor units)
  dailyIncrement: number; // integer paise
  fixedAmount: number; // integer paise
  targetAmount: number; // integer paise
  status: ChallengeStatus;
  pausedAt: string | null; // YYYY-MM-DD
  totalPausedDays: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavingsDayEntry {
  dayNumber: number;
  date: string; // YYYY-MM-DD
  actualAmount: number; // integer paise
  note: string;
  updatedAt: string; // ISO timestamp (client display)
}

export interface SavingsMonthDocument {
  entries: Record<string, SavingsDayEntry>; // keyed by String(dayNumber)
  schemaVersion: number;
  updatedAt?: unknown;
}

export interface ComputedDayItem {
  dayNumber: number;
  date: string; // YYYY-MM-DD
  monthId: string; // YYYY-MM
  targetAmount: number; // paise
  actualAmount: number; // paise
  remainingAmount: number; // paise
  extraAmount: number; // paise
  status: SavingDayStatus;
  note: string;
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
}

export interface ChallengeSummaryStats {
  totalSaved: number; // paise
  targetAmount: number; // paise
  remainingAmount: number; // paise
  completionPercent: number;
  completedDays: number;
  partialDays: number;
  extraDays: number;
  missedDays: number;
  pendingDays: number;
  currentStreak: number;
  longestStreak: number;
  averageDailySaved: number; // paise
  todayItem: ComputedDayItem | null;
}

export interface MilestoneItem {
  id: string;
  title: string;
  description: string;
  category: 'habit' | 'streak' | 'progress' | 'amount';
  achieved: boolean;
  progress: number; // 0..100
  targetLabel: string;
  currentLabel: string;
}

export interface MonthlySummaryItem {
  monthId: string; // YYYY-MM
  label: string;
  targetAmount: number; // paise
  actualAmount: number; // paise
  completedDays: number;
  missedDays: number;
  partialDays: number;
  totalDays: number;
  completionPercent: number;
}
