import type { ReactNode } from 'react';

export interface SectionHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function SectionHeader({ title, description, actions }: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
      <div className="min-w-0">
        <h2 className="text-[16px] font-semibold text-[var(--color-text)]">{title}</h2>
        {description && (
          <p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
