import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, Plus, Target } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { SectionHeader } from '@/components/common/SectionHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { StatusLabel } from '@/components/common/StatusLabel';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { ChallengeFormDialog } from '@/features/challenges/components/ChallengeFormDialog';
import {
  createChallenge,
  type CreateChallengeInput,
} from '@/features/challenges/services/challengeService';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import { SavingEntryDialog } from '@/features/savings/components/SavingEntryDialog';
import { MobileDashboard } from '@/features/dashboard/components/MobileDashboard';
import type { DashboardOutletContext } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import type { ComputedDayItem } from '@/types';
import { formatCurrency } from '@/utils/currency';
import { formatDisplayDate, getTodayInTimezone } from '@/utils/dates';
import { usePageMeta } from '@/utils/seo';

const MonthlySavingsChart = lazy(() =>
  import('@/features/dashboard/components/MonthlySavingsChart').then((m) => ({
    default: m.MonthlySavingsChart,
  }))
);

export function DashboardPage() {
  usePageMeta({ title: 'Dashboard — WitSave365', noIndex: true });
  const { openMobileMenu, openQuickSaving } = useOutletContext<DashboardOutletContext>();
  const { user, preferences } = useAuth();
  const {
    challenges,
    activeChallenge,
    selectChallenge,
    days,
    summary,
    monthlySummaries,
    milestones,
    loadingChallenges,
    loadingSavings,
    error,
    retrySync,
    recordSaving,
    clearSaving,
  } = useWorkspace();

  const [createOpen, setCreateOpen] = useState(false);
  const [quickAddDay, setQuickAddDay] = useState<ComputedDayItem | null>(null);

  const todayStr = getTodayInTimezone(preferences.timezone);
  const firstName = (user?.displayName || '').trim().split(' ')[0] || 'Saver';

  const recentActivity = useMemo(() => {
    return days
      .filter((d) => d.actualAmount > 0)
      .sort((a, b) => b.dayNumber - a.dayNumber)
      .slice(0, 6);
  }, [days]);

  const upcomingMilestones = useMemo(() => {
    return milestones.filter((m) => !m.achieved).slice(0, 4);
  }, [milestones]);

  const handleCreateChallenge = async (values: CreateChallengeInput) => {
    if (!user) return;
    const id = await createChallenge(user.uid, values);
    selectChallenge(id);
    toast.success('Challenge created. Ready to save daily.');
  };

  const handleOpenQuickAdd = () => {
    if (!summary) return;
    const targetDay =
      summary.todayItem ??
      days.find((d) => d.status === 'pending' || d.status === 'missed') ??
      days[0] ??
      null;
    if (targetDay) setQuickAddDay(targetDay);
  };

  if (loadingChallenges) {
    return (
      <>
        <MobileDashboard
          onOpenMenu={openMobileMenu}
          onQuickAdd={openQuickSaving}
          onCreateChallenge={() => setCreateOpen(true)}
        />
        <div className="hidden md:block space-y-5">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </>
    );
  }

  return (
    <>
      <MobileDashboard
        onOpenMenu={openMobileMenu}
        onQuickAdd={openQuickSaving}
        onCreateChallenge={() => setCreateOpen(true)}
      />

      <div className="hidden md:block space-y-6">
        <PageHeader
        title={`Welcome, ${firstName}`}
        description={`${formatDisplayDate(todayStr, 'EEEE, dd MMM yyyy')}`}
        actions={
          <>
            {challenges.length > 0 && activeChallenge && (
              <div className="min-w-[190px]">
                <Select
                  aria-label="Active challenge selector"
                  value={activeChallenge.id}
                  onChange={(e) => selectChallenge(e.target.value)}
                  options={challenges.map((c) => ({ value: c.id, label: c.name }))}
                />
              </div>
            )}
            {activeChallenge ? (
              <Button onClick={handleOpenQuickAdd}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Quick add savings
              </Button>
            ) : (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Challenge
              </Button>
            )}
          </>
        }
      />

      {error && <ErrorState message={error} onRetry={retrySync} />}

      {!activeChallenge || !summary ? (
        <EmptyState
          icon={Target}
          title="No active saving challenge"
          description="Create your first 365-Day Money Saving Challenge or choose a custom fixed, reverse, or goal-based plan."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create your first challenge
            </Button>
          }
        />
      ) : (
        <>
          {/* Flat Horizontal Summary Strip with subtle vertical separators */}
          <section
            aria-label="Challenge summary"
            className="grid grid-cols-2 lg:grid-cols-5 border-b border-[var(--color-border)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]"
          >
            <div className="py-3.5 pr-4 lg:px-4 lg:first:pl-0">
              <p className="text-[12px] text-[var(--color-text-muted)]">Total Saved</p>
              <p className="mt-0.5 text-[22px] font-semibold tabular-nums text-[var(--color-primary)]">
                {formatCurrency(summary.totalSaved, preferences.currency)}
              </p>
            </div>
            <div className="py-3.5 pl-4 lg:px-4">
              <p className="text-[12px] text-[var(--color-text-muted)]">Target Amount</p>
              <p className="mt-0.5 text-[22px] font-semibold tabular-nums text-[var(--color-text)]">
                {formatCurrency(summary.targetAmount, preferences.currency)}
              </p>
            </div>
            <div className="py-3.5 pr-4 lg:px-4">
              <p className="text-[12px] text-[var(--color-text-muted)]">Remaining</p>
              <p className="mt-0.5 text-[22px] font-semibold tabular-nums text-[var(--color-text)]">
                {formatCurrency(summary.remainingAmount, preferences.currency)}
              </p>
            </div>
            <div className="py-3.5 pl-4 lg:px-4">
              <p className="text-[12px] text-[var(--color-text-muted)]">
                {summary.todayItem ? `Today (Day ${summary.todayItem.dayNumber})` : "Today's Target"}
              </p>
              <p className="mt-0.5 text-[22px] font-semibold tabular-nums text-[var(--color-text)]">
                {summary.todayItem
                  ? activeChallenge.type === 'flexible'
                    ? 'Flexible'
                    : formatCurrency(summary.todayItem.targetAmount, preferences.currency)
                  : '—'}
              </p>
            </div>
            <div className="py-3.5 col-span-2 lg:col-span-1 lg:pl-4">
              <p className="text-[12px] text-[var(--color-text-muted)]">Saving Streak</p>
              <p className="mt-0.5 text-[22px] font-semibold tabular-nums text-[var(--color-text)]">
                {summary.currentStreak}{' '}
                <span className="text-[13px] font-normal text-[var(--color-text-muted)]">
                  / best {summary.longestStreak}d
                </span>
              </p>
            </div>
          </section>

          {/* Single Prominent Progress Indicator + Compact Day Counts */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[13px] font-medium text-[var(--color-text)]">
                {activeChallenge.name} progress
              </span>
              <span className="text-[14px] font-semibold tabular-nums text-[var(--color-primary)]">
                {summary.completionPercent.toFixed(1)}%
              </span>
            </div>
            <ProgressBar
              value={summary.completionPercent}
              label="Challenge completion percentage"
            />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-[var(--color-text-secondary)]">
              <span>
                Completed:{' '}
                <strong className="tabular-nums text-[var(--color-text)]">
                  {summary.completedDays + summary.extraDays}
                </strong>
              </span>
              <span>
                Partial:{' '}
                <strong className="tabular-nums text-[var(--color-text)]">
                  {summary.partialDays}
                </strong>
              </span>
              <span>
                Pending:{' '}
                <strong className="tabular-nums text-[var(--color-text)]">
                  {summary.pendingDays}
                </strong>
              </span>
              <span>
                Missed:{' '}
                <strong className="tabular-nums text-[var(--color-text)]">
                  {summary.missedDays}
                </strong>
              </span>
            </div>
          </section>

          {/* Monthly Savings Chart */}
          <section className="pt-2 border-t border-[var(--color-border)]">
            <SectionHeader
              title="Monthly Savings"
              description="Target vs actual savings by month."
              actions={
                <Link
                  to="/app/reports"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-primary)] hover:underline"
                >
                  Full reports
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
            {loadingSavings ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <Suspense fallback={<Skeleton className="h-[260px] w-full" />}>
                <MonthlySavingsChart data={monthlySummaries} currency={preferences.currency} />
              </Suspense>
            )}
          </section>

          {/* Recent Activity & Upcoming Milestones (flat two-column list, no nested cards) */}
          <section className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 pt-2 border-t border-[var(--color-border)]">
            <div>
              <SectionHeader
                title="Recent Savings Activity"
                actions={
                  <Link
                    to="/app/tracker"
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-primary)] hover:underline"
                  >
                    Open tracker
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                }
              />
              {recentActivity.length === 0 ? (
                <p className="py-5 border-y border-[var(--color-border)] text-[13px] text-[var(--color-text-muted)]">
                  No deposits recorded yet. Use Quick add savings to log your first entry.
                </p>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Day</th>
                        <th>Date</th>
                        <th>Saved</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivity.map((item) => (
                        <tr
                          key={item.dayNumber}
                          onClick={() => setQuickAddDay(item)}
                          className="cursor-pointer"
                        >
                          <td className="tabular-nums font-medium">Day {item.dayNumber}</td>
                          <td className="whitespace-nowrap">{formatDisplayDate(item.date)}</td>
                          <td className="tabular-nums font-medium">
                            {formatCurrency(item.actualAmount, preferences.currency)}
                          </td>
                          <td>
                            <StatusLabel status={item.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div>
              <SectionHeader
                title="Upcoming Milestones"
                actions={
                  <Link
                    to="/app/milestones"
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-primary)] hover:underline"
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                }
              />
              {upcomingMilestones.length === 0 ? (
                <p className="py-5 border-y border-[var(--color-border)] text-[13px] text-[var(--color-text-muted)]">
                  All milestones for this challenge have been achieved.
                </p>
              ) : (
                <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
                  {upcomingMilestones.map((m) => (
                    <div key={m.id} className="py-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="font-medium text-[var(--color-text)]">{m.title}</span>
                        <span className="tabular-nums text-[12px] text-[var(--color-text-muted)]">
                          {m.currentLabel} / {m.targetLabel}
                        </span>
                      </div>
                      <ProgressBar value={m.progress} height="sm" label={m.title} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      </div>

      <ChallengeFormDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateChallenge}
        currency={preferences.currency}
        timeZone={preferences.timezone}
      />

      <SavingEntryDialog
        open={Boolean(quickAddDay)}
        onClose={() => setQuickAddDay(null)}
        day={quickAddDay}
        currency={preferences.currency}
        isFlexible={activeChallenge?.type === 'flexible'}
        onSave={recordSaving}
        onUndo={clearSaving}
      />
    </>
  );
}
