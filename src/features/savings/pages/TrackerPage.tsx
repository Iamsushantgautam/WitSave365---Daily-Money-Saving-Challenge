import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Check, Grid3x3, List, Search, Target } from 'lucide-react';
import { toast } from 'sonner';
import { APP_CONFIG } from '@/config/app';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { StatusLabel } from '@/components/common/StatusLabel';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { ChallengeGrid } from '@/features/savings/components/ChallengeGrid';
import { SavingEntryDialog } from '@/features/savings/components/SavingEntryDialog';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import { useAuth } from '@/hooks/useAuth';
import type { ComputedDayItem, SavingDayStatus } from '@/types';
import { formatCurrency } from '@/utils/currency';
import { formatDisplayDate, formatMonthLabel } from '@/utils/dates';
import { getFriendlyErrorMessage } from '@/utils/errors';
import { usePageMeta } from '@/utils/seo';

export function TrackerPage() {
  usePageMeta({ title: 'Daily Savings Tracker — WitSave365', noIndex: true });
  const { preferences } = useAuth();
  const {
    challenges,
    activeChallenge,
    selectChallenge,
    days,
    summary,
    loadingChallenges,
    loadingSavings,
    error,
    retrySync,
    recordSaving,
    clearSaving,
  } = useWorkspace();

  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | SavingDayStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedDay, setSelectedDay] = useState<ComputedDayItem | null>(null);

  const monthOptions = useMemo(() => {
    const ids = Array.from(new Set(days.map((d) => d.monthId)));
    return [
      { value: 'all', label: 'All months' },
      ...ids.map((id) => ({ value: id, label: formatMonthLabel(id) })),
    ];
  }, [days]);

  const filteredDays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = days.filter((d) => {
      if (monthFilter !== 'all' && d.monthId !== monthFilter) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (q) {
        const matchesDay = `day ${d.dayNumber}`.includes(q) || String(d.dayNumber) === q;
        const matchesDate = d.date.includes(q) || formatDisplayDate(d.date).toLowerCase().includes(q);
        const matchesNote = d.note.toLowerCase().includes(q);
        if (!matchesDay && !matchesDate && !matchesNote) return false;
      }
      return true;
    });
    return sortOrder === 'asc' ? list : [...list].reverse();
  }, [days, monthFilter, statusFilter, searchQuery, sortOrder]);

  const handleJumpToday = () => {
    const todayItem = days.find((d) => d.isToday);
    if (!todayItem) {
      toast.info('Today is outside the selected challenge date range.');
      return;
    }
    setMonthFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setSelectedDay(todayItem);
  };

  const handleQuickMarkSaved = async (day: ComputedDayItem) => {
    if (day.targetAmount <= 0) {
      setSelectedDay(day);
      return;
    }
    try {
      await recordSaving({
        dayNumber: day.dayNumber,
        date: day.date,
        actualAmount: day.targetAmount,
        note: day.note,
      });
      toast.success(`Marked Day ${day.dayNumber} as saved.`);
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err));
    }
  };

  if (loadingChallenges) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!activeChallenge) {
    return (
      <div className="space-y-4">
        <PageHeader title="Daily Tracker" description="Track daily deposits across your challenge." />
        <EmptyState
          icon={Target}
          title="No challenges yet"
          description="Create your first savings challenge to unlock the interactive 365-day grid and daily tracker."
          action={
            <Link to="/app/challenges">
              <Button>Create Challenge</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const isFlexible = activeChallenge.type === 'flexible';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Daily Tracker"
        description={`${activeChallenge.name} · ${activeChallenge.duration} days (${formatDisplayDate(activeChallenge.startDate)})`}
        actions={
          <>
            {challenges.length > 1 && (
              <div className="min-w-[180px]">
                <Select
                  aria-label="Active challenge"
                  value={activeChallenge.id}
                  onChange={(e) => selectChallenge(e.target.value)}
                  options={challenges.map((c) => ({ value: c.id, label: c.name }))}
                />
              </div>
            )}
            <Button variant="outline" size="sm" onClick={handleJumpToday}>
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Today
            </Button>
          </>
        }
      />

      {error && <ErrorState message={error} onRetry={retrySync} />}

      {/* Flat horizontal summary strip — compact 3-col grid on mobile, inline row on desktop */}
      {summary && (
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap sm:items-center gap-x-4 sm:gap-x-6 gap-y-2.5 border-b border-[var(--color-border)] pb-3 text-[13px]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
            <span className="text-[12px] sm:text-[13px] text-[var(--color-text-muted)]">Saved</span>
            <strong className="tabular-nums text-[15px] sm:text-[13px] text-[var(--color-text)]">
              {formatCurrency(summary.totalSaved, preferences.currency)}
            </strong>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
            <span className="text-[12px] sm:text-[13px] text-[var(--color-text-muted)]">Completed</span>
            <strong className="tabular-nums text-[15px] sm:text-[13px] text-[var(--color-success)]">
              {summary.completedDays + summary.extraDays}
            </strong>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
            <span className="text-[12px] sm:text-[13px] text-[var(--color-text-muted)]">Partial</span>
            <strong className="tabular-nums text-[15px] sm:text-[13px] text-[var(--color-warning)]">
              {summary.partialDays}
            </strong>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
            <span className="text-[12px] sm:text-[13px] text-[var(--color-text-muted)]">Missed</span>
            <strong className="tabular-nums text-[15px] sm:text-[13px] text-[var(--color-danger)]">
              {summary.missedDays}
            </strong>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
            <span className="text-[12px] sm:text-[13px] text-[var(--color-text-muted)]">Pending</span>
            <strong className="tabular-nums text-[15px] sm:text-[13px] text-[var(--color-text)]">
              {summary.pendingDays}
            </strong>
          </div>
        </div>
      )}

      {/* Compact filter bar — Search full width, Month+Status side by side, Sort+Toggle aligned at 40px */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex flex-col sm:grid sm:grid-cols-3 gap-2.5 flex-1 max-w-2xl">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search day, date, or note"
              maxLength={APP_CONFIG.maxSearchLength}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search day, date, note..."
              className="h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] pl-9 pr-3 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
            />
          </div>
          <div className="grid grid-cols-2 sm:contents gap-2.5">
            <Select
              aria-label="Filter by month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              options={monthOptions}
            />
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | SavingDayStatus)}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'completed', label: 'Completed' },
                { value: 'extra', label: 'Extra Saved' },
                { value: 'partial', label: 'Partially Saved' },
                { value: 'missed', label: 'Missed' },
                { value: 'pending', label: 'Pending' },
              ]}
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5 lg:shrink-0">
          <div className="flex-1 min-w-0 lg:w-[152px] lg:flex-none">
            <Select
              aria-label="Sort order"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              options={[
                { value: 'asc', label: 'Oldest first' },
                { value: 'desc', label: 'Newest first' },
              ]}
            />
          </div>
          <div className="inline-flex h-[40px] shrink-0 items-center rounded-[var(--radius-md)] border border-[var(--color-border)] p-0.5 bg-[var(--color-surface)]">
            <button
              type="button"
              aria-pressed={view === 'grid'}
              aria-label="Grid view"
              onClick={() => setView('grid')}
              className={`inline-flex h-full items-center gap-1.5 rounded-[var(--radius-sm)] px-3 text-[13px] font-medium cursor-pointer transition-colors ${
                view === 'grid'
                  ? 'bg-[var(--color-background)] text-[var(--color-text)] border border-[var(--color-border)]'
                  : 'text-[var(--color-text-muted)] border border-transparent'
              }`}
            >
              <Grid3x3 className="h-4 w-4" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              aria-pressed={view === 'list'}
              aria-label="List view"
              onClick={() => setView('list')}
              className={`inline-flex h-full items-center gap-1.5 rounded-[var(--radius-sm)] px-3 text-[13px] font-medium cursor-pointer transition-colors ${
                view === 'list'
                  ? 'bg-[var(--color-background)] text-[var(--color-text)] border border-[var(--color-border)]'
                  : 'text-[var(--color-text-muted)] border border-transparent'
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              List
            </button>
          </div>
        </div>
      </div>

      {loadingSavings ? (
        <Skeleton className="h-64 w-full" />
      ) : filteredDays.length === 0 ? (
        <EmptyState
          title="No days match your filters"
          description="Try clearing your search or selecting a different month or status."
        />
      ) : view === 'grid' ? (
        <ChallengeGrid
          days={filteredDays}
          currency={preferences.currency}
          onSelectDay={setSelectedDay}
          isFlexible={isFlexible}
        />
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Date</th>
                <th>Target</th>
                <th>Saved</th>
                <th>Remaining</th>
                <th>Status</th>
                <th>Notes</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredDays.map((day) => (
                <tr key={day.dayNumber} className={day.isToday ? 'bg-[var(--color-info-light)]/35' : ''}>
                  <td className="font-medium tabular-nums whitespace-nowrap">
                    {day.dayNumber}
                    {day.isToday && (
                      <span className="ml-1.5 text-[11px] font-semibold text-[var(--color-info)]">
                        Today
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap">{formatDisplayDate(day.date)}</td>
                  <td className="tabular-nums whitespace-nowrap">
                    {isFlexible ? '—' : formatCurrency(day.targetAmount, preferences.currency)}
                  </td>
                  <td className="tabular-nums font-medium whitespace-nowrap">
                    {formatCurrency(day.actualAmount, preferences.currency)}
                  </td>
                  <td className="tabular-nums text-[var(--color-text-muted)] whitespace-nowrap">
                    {isFlexible ? '—' : formatCurrency(day.remainingAmount, preferences.currency)}
                  </td>
                  <td>
                    <StatusLabel status={day.status} />
                  </td>
                  <td className="text-[var(--color-text-muted)] max-w-[200px] truncate">
                    {day.note || '—'}
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {!isFlexible && day.actualAmount === 0 && day.targetAmount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleQuickMarkSaved(day)}
                          title={`Mark Day ${day.dayNumber} as saved`}
                        >
                          <Check className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                          Save
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedDay(day)}
                      >
                        {day.actualAmount > 0 ? 'Edit' : 'Log'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <SavingEntryDialog
        open={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        day={selectedDay}
        currency={preferences.currency}
        isFlexible={isFlexible}
        onSave={recordSaving}
        onUndo={clearSaving}
      />
    </div>
  );
}
