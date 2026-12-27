import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Menu,
  Plus,
  Target,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/common/ErrorState';
import { UserAvatar } from '@/components/common/UserAvatar';
import { SyncStatus } from '@/components/common/SyncStatus';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { getSavingStatusLabel } from '@/components/common/StatusLabel';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import type { ComputedDayItem } from '@/types';
import { formatCurrency, fromPaise, toPaise } from '@/utils/currency';
import { formatDisplayDate } from '@/utils/dates';

type AnalyticsRange = 'weekly' | 'monthly' | 'yearly';

export interface MobileDashboardProps {
  onOpenMenu: () => void;
  onQuickAdd: (day?: ComputedDayItem) => void;
  onCreateChallenge: () => void;
}

export function MobileDashboard({
  onOpenMenu,
  onQuickAdd,
  onCreateChallenge,
}: MobileDashboardProps) {
  const { user, preferences } = useAuth();
  const {
    challenges,
    activeChallenge,
    selectChallenge,
    days,
    summary,
    monthlySummaries,
    loadingChallenges,
    loadingSavings,
    error,
    syncState,
    retrySync,
  } = useWorkspace();

  const [hideBalance, setHideBalance] = useState(false);
  const [range, setRange] = useState<AnalyticsRange>('monthly');

  const firstName = (user?.displayName || '').trim().split(' ')[0] || 'Saver';

  const chartData = useMemo(() => {
    if (range === 'weekly') {
      const recent = days.filter((d) => d.isPast || d.isToday).slice(-7);
      const source = recent.length > 0 ? recent : days.slice(0, 7);
      return source.map((d) => ({
        label: `D${d.dayNumber}`,
        Saved: Number(fromPaise(d.actualAmount).toFixed(2)),
      }));
    }
    if (range === 'yearly') {
      const byYear = new Map<string, number>();
      for (const d of days) {
        const y = d.date.slice(0, 4);
        byYear.set(y, (byYear.get(y) ?? 0) + d.actualAmount);
      }
      return Array.from(byYear.entries()).map(([year, total]) => ({
        label: year,
        Saved: Number(fromPaise(total).toFixed(2)),
      }));
    }
    return monthlySummaries.slice(0, 12).map((m) => ({
      label: m.label.split(' ')[0] ?? m.label,
      Saved: Number(fromPaise(m.actualAmount).toFixed(2)),
    }));
  }, [range, days, monthlySummaries]);

  const recentActivity = useMemo(
    () =>
      days
        .filter((d) => d.actualAmount > 0)
        .sort((a, b) => b.dayNumber - a.dayNumber)
        .slice(0, 5),
    [days]
  );

  const maskValue = (paise: number) =>
    hideBalance ? '•••••' : formatCurrency(paise, preferences.currency);

  if (loadingChallenges) {
    return (
      <div className="md:hidden space-y-4 pb-4">
        <Skeleton className="h-[180px] w-full rounded-none" />
        <div className="px-4 space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="md:hidden flex flex-col bg-[var(--color-background)] min-w-0">
      {/* Compact Blue App Header */}
      <header className="safe-area-top bg-[var(--color-primary)] text-[var(--color-primary-foreground)] px-4 pt-3 pb-14">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-current cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-[12px] opacity-85 truncate">Welcome back</p>
              <h1 className="text-[17px] font-semibold leading-tight truncate">
                Hi, {firstName}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="[&_button]:text-current [&_button]:hover:bg-white/15">
              <ThemeToggle />
            </div>
            <Link
              to="/app/settings"
              aria-label="Profile and settings"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 overflow-hidden"
            >
              <UserAvatar
                src={user?.photoURL}
                name={user?.displayName}
                email={user?.email}
                className="h-full w-full rounded-full"
                fallbackClassName="text-[14px] font-semibold text-white"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content pulled up cleanly over header bottom */}
      <div className="-mt-10 px-4 space-y-5 pb-4">
        {syncState !== 'idle' && syncState !== 'saved' && (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 flex items-center justify-between">
            <SyncStatus state={syncState} onRetry={retrySync} />
          </div>
        )}

        {error && <ErrorState message={error} onRetry={retrySync} />}

        {!activeChallenge || !summary ? (
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 text-center space-y-3">
            <Target className="h-7 w-7 text-[var(--color-primary)] mx-auto" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-[16px] font-semibold text-[var(--color-text)]">
                No active challenge
              </h2>
              <p className="text-[13px] text-[var(--color-text-muted)]">
                Start your 365-Day Money Saving Challenge or a custom goal.
              </p>
            </div>
            <Button onClick={onCreateChallenge} fullWidth>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Challenge
            </Button>
          </div>
        ) : (
          <>
            {/* Wallet-style Savings Summary Card */}
            <section aria-label="Savings summary" className="mobile-summary-wallet p-4 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] opacity-85">Total Saved</span>
                    <button
                      type="button"
                      onClick={() => setHideBalance((v) => !v)}
                      aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
                    >
                      {hideBalance ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p className="mt-0.5 text-[28px] font-bold tabular-nums leading-tight truncate">
                    {maskValue(summary.totalSaved)}
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-semibold tabular-nums">
                  {summary.completionPercent.toFixed(0)}%
                </span>
              </div>

              {/* Active challenge pill / selector */}
              <div className="flex items-center justify-between gap-2 text-[12px]">
                {challenges.length > 1 ? (
                  <select
                    aria-label="Active challenge"
                    value={activeChallenge.id}
                    onChange={(e) => selectChallenge(e.target.value)}
                    className="min-w-0 flex-1 truncate rounded-[var(--radius-sm)] bg-white/15 px-2.5 py-1.5 text-[12px] font-medium text-current border border-white/20 outline-none"
                  >
                    {challenges.map((c) => (
                      <option key={c.id} value={c.id} className="text-[#0f172a] bg-white">
                        {c.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="truncate font-medium opacity-95">{activeChallenge.name}</span>
                )}
                <button
                  type="button"
                  onClick={() => onQuickAdd()}
                  className="shrink-0 inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-white text-[#1d4ed8] px-2.5 py-1.5 text-[12px] font-semibold cursor-pointer active:scale-95 transition-transform"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Save
                </button>
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <div
                  role="progressbar"
                  aria-label="Challenge completion"
                  aria-valuenow={Math.round(summary.completionPercent)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 w-full overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className="h-full rounded-full bg-white transition-all duration-200"
                    style={{ width: `${Math.min(100, summary.completionPercent)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-[12px] tabular-nums opacity-90">
                  <span>Target: {maskValue(summary.targetAmount)}</span>
                  <span>Left: {maskValue(summary.remainingAmount)}</span>
                </div>
              </div>
            </section>

            {/* Quick Actions Row */}
            <section aria-label="Quick actions" className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => onQuickAdd()}
                className="flex flex-col items-center gap-1.5 py-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface)] cursor-pointer active:scale-95 transition-transform"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium text-[var(--color-text)] text-center leading-tight">
                  Add Saving
                </span>
              </button>

              <Link
                to="/app/tracker"
                className="flex flex-col items-center gap-1.5 py-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface)] active:scale-95 transition-transform"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)]">
                  <CalendarDays className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium text-[var(--color-text)] text-center leading-tight">
                  Daily Tracker
                </span>
              </Link>

              <Link
                to="/app/challenges"
                className="flex flex-col items-center gap-1.5 py-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface)] active:scale-95 transition-transform"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)]">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium text-[var(--color-text)] text-center leading-tight">
                  Challenges
                </span>
              </Link>

              <Link
                to="/app/reports"
                className="flex flex-col items-center gap-1.5 py-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface)] active:scale-95 transition-transform"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)]">
                  <BarChart3 className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium text-[var(--color-text)] text-center leading-tight">
                  Analytics
                </span>
              </Link>
            </section>

            {/* Savings Analytics */}
            <section className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-[var(--color-text)]">
                  Savings Analytics
                </h2>
                <div
                  role="tablist"
                  aria-label="Analytics period"
                  className="inline-flex rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5 text-[11px]"
                >
                  {(['weekly', 'monthly', 'yearly'] as AnalyticsRange[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={range === item}
                      onClick={() => setRange(item)}
                      className={`px-2 py-1 rounded-[var(--radius-sm)] font-medium capitalize cursor-pointer transition-colors ${
                        range === item
                          ? 'bg-[var(--color-background)] text-[var(--color-primary)] border border-[var(--color-border)]'
                          : 'text-[var(--color-text-muted)] border border-transparent'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {loadingSavings ? (
                <Skeleton className="h-[190px] w-full" />
              ) : (
                <div style={{ width: '100%', height: 190 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 6, right: 4, left: -12, bottom: 0 }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--color-chart-grid)"
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
                        axisLine={{ stroke: 'var(--color-border)' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) =>
                          formatCurrency(toPaise(v), preferences.currency, { compact: true })
                        }
                      />
                      <Tooltip
                        cursor={{ fill: 'var(--color-surface-hover)' }}
                        contentStyle={{
                          backgroundColor: 'var(--color-background)',
                          borderColor: 'var(--color-border)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: 'var(--color-text)',
                        }}
                        formatter={(value: unknown) =>
                          formatCurrency(toPaise(Number(value) || 0), preferences.currency)
                        }
                      />
                      <Bar
                        dataKey="Saved"
                        fill="var(--color-primary)"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={26}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            {/* Recent Activity List */}
            <section className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-[var(--color-text)]">
                  Recent Activity
                </h2>
                <Link
                  to="/app/tracker"
                  className="text-[13px] font-medium text-[var(--color-primary)] hover:underline"
                >
                  View All
                </Link>
              </div>

              {recentActivity.length === 0 ? (
                <p className="py-4 border-y border-[var(--color-border)] text-[13px] text-[var(--color-text-muted)] text-center">
                  No deposits logged yet. Tap the center + button to record your first saving.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
                  {recentActivity.map((item) => {
                    const isDone = item.status === 'completed' || item.status === 'extra';
                    return (
                      <li key={item.dayNumber}>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(item)}
                          className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--color-surface)] active:bg-[var(--color-surface-hover)] cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                                isDone
                                  ? 'bg-[var(--color-success-light)] text-[var(--color-success)]'
                                  : 'bg-[var(--color-warning-light)] text-[var(--color-warning)]'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Clock className="h-4 w-4" aria-hidden="true" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[14px] font-medium text-[var(--color-text)] truncate">
                                Day {item.dayNumber}
                              </p>
                              <p className="text-[12px] text-[var(--color-text-muted)] truncate">
                                {formatDisplayDate(item.date)} &middot; {getSavingStatusLabel(item.status)}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`text-[14px] font-semibold tabular-nums shrink-0 ${
                              isDone ? 'text-[var(--color-success)]' : 'text-[var(--color-text)]'
                            }`}
                          >
                            {hideBalance
                              ? '•••'
                              : `+${formatCurrency(item.actualAmount, preferences.currency)}`}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
