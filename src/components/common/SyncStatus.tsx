import { Cloud, CloudOff, Loader2, AlertCircle, Clock } from 'lucide-react';
import type { SyncState } from '@/types';

export interface SyncStatusProps {
  state: SyncState;
  onRetry?: () => void;
}

const stateConfig: Record<
  Exclude<SyncState, 'idle'>,
  { label: string; colorClass: string; icon: typeof Cloud }
> = {
  loading: {
    label: 'Loading...',
    colorClass: 'text-[var(--color-text-muted)]',
    icon: Loader2,
  },
  saving: {
    label: 'Saving...',
    colorClass: 'text-[var(--color-info)]',
    icon: Loader2,
  },
  saved: {
    label: 'All changes saved',
    colorClass: 'text-[var(--color-success)]',
    icon: Cloud,
  },
  offline: {
    label: 'Offline',
    colorClass: 'text-[var(--color-warning)]',
    icon: CloudOff,
  },
  pending: {
    label: 'Sync pending',
    colorClass: 'text-[var(--color-warning)]',
    icon: Clock,
  },
  error: {
    label: 'Sync failed',
    colorClass: 'text-[var(--color-danger)]',
    icon: AlertCircle,
  },
};

export function SyncStatus({ state, onRetry }: SyncStatusProps) {
  if (state === 'idle') return null;
  const cfg = stateConfig[state];
  const Icon = cfg.icon;
  const spinning = state === 'saving' || state === 'loading';

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap ${cfg.colorClass}`}
    >
      <Icon
        className={`h-4 w-4 shrink-0 ${spinning ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
      <span>{cfg.label}</span>
      {state === 'error' && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="underline hover:opacity-80 cursor-pointer ml-1"
        >
          Retry
        </button>
      )}
    </span>
  );
}
