import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      {Icon && (
        <Icon
          className="h-6 w-6 text-[var(--color-text-muted)] mb-2.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      <h3 className="text-[15px] font-semibold text-[var(--color-text)]">{title}</h3>
      <p className="mt-1 max-w-md text-[13px] text-[var(--color-text-muted)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
