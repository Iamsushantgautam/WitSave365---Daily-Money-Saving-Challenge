import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { subscribeToChallenges } from '@/features/challenges/services/challengeService';
import {
  deleteDayEntry,
  saveDayEntry,
  subscribeToChallengeSavings,
} from '@/features/savings/services/savingsService';
import type {
  ChallengeRecord,
  ChallengeSummaryStats,
  ComputedDayItem,
  MilestoneItem,
  MonthlySummaryItem,
  SavingsDayEntry,
  SyncState,
} from '@/types';
import {
  buildChallengeDays,
  computeChallengeSummary,
  computeMilestones,
  computeMonthlySummaries,
} from '@/utils/calculations';
import { getFriendlyErrorMessage } from '@/utils/errors';

const ACTIVE_CHALLENGE_STORAGE_KEY = 'witsave365_active_challenge_id';

export interface WorkspaceContextValue {
  challenges: ChallengeRecord[];
  activeChallenge: ChallengeRecord | null;
  selectChallenge: (id: string) => void;
  entriesByDay: Record<string, SavingsDayEntry>;
  days: ComputedDayItem[];
  summary: ChallengeSummaryStats | null;
  monthlySummaries: MonthlySummaryItem[];
  milestones: MilestoneItem[];
  loadingChallenges: boolean;
  loadingSavings: boolean;
  error: string | null;
  syncState: SyncState;
  retrySync: () => void;
  recordSaving: (params: {
    dayNumber: number;
    date: string;
    actualAmount: number;
    note: string;
  }) => Promise<void>;
  clearSaving: (params: { dayNumber: number; date: string }) => Promise<void>;
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user, preferences } = useAuth();
  const isOnline = useOnlineStatus();

  const [challenges, setChallenges] = useState<ChallengeRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ACTIVE_CHALLENGE_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [entriesByDay, setEntriesByDay] = useState<Record<string, SavingsDayEntry>>({});
  const [loadingChallenges, setLoadingChallenges] = useState(true);
  const [loadingSavings, setLoadingSavings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const [isMutating, setIsMutating] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);
  const [challengesFromCache, setChallengesFromCache] = useState(false);
  const [savingsFromCache, setSavingsFromCache] = useState(false);
  const [hasCompletedServerSync, setHasCompletedServerSync] = useState(false);

  // Clear state cleanly when user changes or signs out
  useEffect(() => {
    if (!user) {
      setChallenges([]);
      setEntriesByDay({});
      setLoadingChallenges(false);
      setLoadingSavings(false);
      setError(null);
      setHasCompletedServerSync(false);
      return;
    }

    setLoadingChallenges(true);
    setError(null);

    const unsubscribe = subscribeToChallenges(
      user.uid,
      (list, meta) => {
        setChallenges(list);
        setChallengesFromCache(meta.fromCache);
        setHasPendingWrites((prev) => meta.hasPendingWrites || prev);
        if (!meta.fromCache && !meta.hasPendingWrites) {
          setHasCompletedServerSync(true);
        }
        setLoadingChallenges(false);
      },
      (err) => {
        setError(getFriendlyErrorMessage(err));
        setLoadingChallenges(false);
      }
    );

    return () => unsubscribe();
  }, [user, retryCounter]);

  // Select active challenge deterministically (prefer stored active, else first non-archived)
  const activeChallenge = useMemo(() => {
    if (challenges.length === 0) return null;
    if (selectedId) {
      const match = challenges.find((c) => c.id === selectedId);
      if (match) return match;
    }
    return challenges.find((c) => c.status === 'active') ?? challenges[0] ?? null;
  }, [challenges, selectedId]);

  const selectChallenge = useCallback((id: string) => {
    setSelectedId(id);
    try {
      window.localStorage.setItem(ACTIVE_CHALLENGE_STORAGE_KEY, id);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Subscribe to monthly savings docs for the active challenge only (Spark plan friendly)
  useEffect(() => {
    if (!user || !activeChallenge) {
      setEntriesByDay({});
      setLoadingSavings(false);
      setSavingsFromCache(false);
      setHasPendingWrites(false);
      return;
    }

    setLoadingSavings(true);
    const unsubscribe = subscribeToChallengeSavings(
      user.uid,
      activeChallenge.id,
      (merged, meta) => {
        setEntriesByDay(merged);
        setSavingsFromCache(meta.fromCache);
        setHasPendingWrites(meta.hasPendingWrites);
        if (!meta.fromCache && !meta.hasPendingWrites) {
          setHasCompletedServerSync(true);
        }
        setLoadingSavings(false);
      },
      (err) => {
        setError(getFriendlyErrorMessage(err));
        setLoadingSavings(false);
      }
    );

    return () => unsubscribe();
  }, [user, activeChallenge, retryCounter]);

  const days = useMemo(() => {
    if (!activeChallenge) return [];
    return buildChallengeDays(activeChallenge, entriesByDay, preferences.timezone);
  }, [activeChallenge, entriesByDay, preferences.timezone]);

  const summary = useMemo(() => {
    if (!activeChallenge) return null;
    return computeChallengeSummary(activeChallenge, days);
  }, [activeChallenge, days]);

  const monthlySummaries = useMemo(() => computeMonthlySummaries(days), [days]);

  const milestones = useMemo(() => {
    if (!summary) return [];
    return computeMilestones(summary, preferences.currency);
  }, [summary, preferences.currency]);

  const retrySync = useCallback(() => {
    setError(null);
    setRetryCounter((c) => c + 1);
  }, []);

  const recordSaving = useCallback(
    async (params: {
      dayNumber: number;
      date: string;
      actualAmount: number;
      note: string;
    }) => {
      if (!user || !activeChallenge) {
        throw new Error('APP:No active challenge selected.');
      }
      setIsMutating(true);
      setError(null);
      try {
        await saveDayEntry({
          uid: user.uid,
          challengeId: activeChallenge.id,
          dayNumber: params.dayNumber,
          date: params.date,
          actualAmount: params.actualAmount,
          note: params.note,
        });
      } catch (err) {
        const msg = getFriendlyErrorMessage(err);
        setError(msg);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [user, activeChallenge]
  );

  const clearSaving = useCallback(
    async (params: { dayNumber: number; date: string }) => {
      if (!user || !activeChallenge) {
        throw new Error('APP:No active challenge selected.');
      }
      setIsMutating(true);
      setError(null);
      try {
        await deleteDayEntry({
          uid: user.uid,
          challengeId: activeChallenge.id,
          dayNumber: params.dayNumber,
          date: params.date,
        });
      } catch (err) {
        const msg = getFriendlyErrorMessage(err);
        setError(msg);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [user, activeChallenge]
  );

  // Never show "All changes saved" unless server write is confirmed and not pending/offline
  const syncState: SyncState = useMemo(() => {
    if (error) return 'error';
    if (!isOnline) return 'offline';
    if (loadingChallenges || loadingSavings) return 'loading';
    if (isMutating) return 'saving';
    if (hasPendingWrites) return 'pending';
    if (challengesFromCache || savingsFromCache) return 'pending';
    if (hasCompletedServerSync) return 'saved';
    return 'idle';
  }, [
    error,
    isOnline,
    loadingChallenges,
    loadingSavings,
    isMutating,
    hasPendingWrites,
    challengesFromCache,
    savingsFromCache,
    hasCompletedServerSync,
  ]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      challenges,
      activeChallenge,
      selectChallenge,
      entriesByDay,
      days,
      summary,
      monthlySummaries,
      milestones,
      loadingChallenges,
      loadingSavings,
      error,
      syncState,
      retrySync,
      recordSaving,
      clearSaving,
    }),
    [
      challenges,
      activeChallenge,
      selectChallenge,
      entriesByDay,
      days,
      summary,
      monthlySummaries,
      milestones,
      loadingChallenges,
      loadingSavings,
      error,
      syncState,
      retrySync,
      recordSaving,
      clearSaving,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
