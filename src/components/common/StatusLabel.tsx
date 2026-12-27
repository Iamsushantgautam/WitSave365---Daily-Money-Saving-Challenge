import { Check, Circle, Clock, PlusCircle, XCircle } from 'lucide-react';
import type { SavingDayStatus } from '@/types';

const STATUS_META: Record<
  SavingDayStatus,
  { label: string; icon: typeof Check; textClass: string; bgClass: string }
> = {
  completed: {
    label: 'Completed',
    icon: Check,
    textClass: 'text-[var(--color-success)]',
    bgClass: 'bg-[var(--color-success-light)]',
  },
  extra: {
    label: 'Extra Saved',
    icon: PlusCircle,
    textClass: 'text-[var(--color-success)]',
    bgClass: 'bg-[var(--color-success-light)]',
  },
  partial: {
    label: 'Partially Saved',
    icon: Clock,
    textClass: 'text-[var(--color-warning)]',
    bgClass: 'bg-[var(--color-warning-light)]',
  },
  missed: {
    label: 'Missed',
    icon: XCircle,
    textClass: 'text-[var(--color-danger)]',
    bgClass: 'bg-[var(--color-danger-light)]',
  },
  pending: {
    label: 'Pending',
    icon: Circle,
    textClass: 'text-[var(--color-text-muted)]',
    bgClass: 'bg-[var(--color-surface)]',
  },
};

export function getSavingStatusLabel(status: SavingDayStatus): string {
  return STATUS_META[status].label;
}

export function StatusLabel({ status }: { status: SavingDayStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${meta.bgClass} ${meta.textClass}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
