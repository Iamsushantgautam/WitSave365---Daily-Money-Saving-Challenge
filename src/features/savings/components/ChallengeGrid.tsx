import { Check, Clock, Plus, X } from 'lucide-react';
import type { ComputedDayItem, CurrencyCode, SavingDayStatus } from '@/types';
import { formatCurrency } from '@/utils/currency';
import { formatDisplayDate } from '@/utils/dates';
import { getSavingStatusLabel } from '@/components/common/StatusLabel';

export interface ChallengeGridProps {
  days: ComputedDayItem[];
  currency: CurrencyCode;
  onSelectDay: (day: ComputedDayItem) => void;
  isFlexible?: boolean;
}

const cellStyles: Record<SavingDayStatus, string> = {
  completed:
    'bg-[var(--color-success-light)] border-[var(--color-success)] text-[var(--color-text)]',
  extra:
    'bg-[var(--color-success-light)] border-[var(--color-success)] text-[var(--color-text)]',
  partial:
    'bg-[var(--color-warning-light)] border-[var(--color-warning)] text-[var(--color-text)]',
  missed:
    'bg-[var(--color-danger-light)] border-[var(--color-danger)] text-[var(--color-text)]',
  pending:
    'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]',
};

function StatusCornerIcon({ status }: { status: SavingDayStatus }) {
  switch (status) {
    case 'completed':
      return <Check className="h-2.5 w-2.5 text-[var(--color-success)] shrink-0" aria-hidden="true" />;
    case 'extra':
      return <Plus className="h-2.5 w-2.5 text-[var(--color-success)] shrink-0" aria-hidden="true" />;
    case 'partial':
      return <Clock className="h-2.5 w-2.5 text-[var(--color-warning)] shrink-0" aria-hidden="true" />;
    case 'missed':
      return <X className="h-2.5 w-2.5 text-[var(--color-danger)] shrink-0" aria-hidden="true" />;
    default:
      return null;
  }
}

export function ChallengeGrid({
  days,
  currency,
  onSelectDay,
  isFlexible = false,
}: ChallengeGridProps) {
  return (
    <div className="space-y-3">
      {/* Compact accessible legend */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[12px] text-[var(--color-text-secondary)]">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border border-[var(--color-success)] bg-[var(--color-success-light)]">
            <Check className="h-2.5 w-2.5 text-[var(--color-success)]" aria-hidden="true" />
          </span>
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border border-[var(--color-warning)] bg-[var(--color-warning-light)]">
            <Clock className="h-2.5 w-2.5 text-[var(--color-warning)]" aria-hidden="true" />
          </span>
          Partial
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border border-[var(--color-danger)] bg-[var(--color-danger-light)]">
            <X className="h-2.5 w-2.5 text-[var(--color-danger)]" aria-hidden="true" />
          </span>
          Missed
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-block h-3.5 w-3.5 rounded-[2px] border border-[var(--color-border-strong)] bg-[var(--color-surface)]" />
          Pending
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-block h-3.5 w-3.5 rounded-[2px] ring-2 ring-[var(--color-info)] bg-[var(--color-background)]" />
          Today
        </span>
      </div>

      <div className="challenge-grid" role="list" aria-label="Savings challenge days grid">
        {days.map((day) => {
          const targetLabel = isFlexible
            ? 'Flexible'
            : formatCurrency(day.targetAmount, currency);
          const statusLabel = getSavingStatusLabel(day.status);
          const ariaLabel = `Day ${day.dayNumber}, ${formatDisplayDate(day.date)}, target ${targetLabel}, saved ${formatCurrency(day.actualAmount, currency)}, status ${statusLabel}${day.isToday ? ', today' : ''}`;

          return (
            <button
              key={day.dayNumber}
              type="button"
              role="listitem"
              aria-label={ariaLabel}
              onClick={() => onSelectDay(day)}
              data-today={day.isToday ? 'true' : undefined}
              className={`relative flex flex-col items-start justify-between min-h-[52px] rounded-[var(--radius-sm)] border p-1.5 text-left transition-colors duration-[var(--transition-fast)] cursor-pointer ${cellStyles[day.status]} ${
                day.isToday ? 'ring-2 ring-[var(--color-info)] ring-offset-1 ring-offset-[var(--color-background)]' : ''
              }`}
            >
              <span className="w-full flex items-center justify-between gap-1 text-[11px] font-medium tabular-nums text-[var(--color-text-muted)]">
                <span>{day.dayNumber}</span>
                <StatusCornerIcon status={day.status} />
              </span>
              <span className="text-[11px] font-semibold tabular-nums leading-tight truncate w-full text-[var(--color-text)]">
                {day.actualAmount > 0
                  ? formatCurrency(day.actualAmount, currency)
                  : isFlexible
                    ? '—'
                    : formatCurrency(day.targetAmount, currency)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
