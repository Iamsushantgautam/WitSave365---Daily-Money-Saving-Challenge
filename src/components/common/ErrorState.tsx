import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[var(--color-danger)] bg-[var(--color-danger-light)] rounded-[var(--radius-md)] px-4 py-3 text-[13px]"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertCircle
          className="h-[18px] w-[18px] text-[var(--color-danger)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-[var(--color-text)]">{title}</p>
          <p className="text-[var(--color-text-secondary)] mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
