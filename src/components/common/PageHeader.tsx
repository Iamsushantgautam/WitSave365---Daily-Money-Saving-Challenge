import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--color-border)] pb-4 mb-5">
      <div className="min-w-0">
        <h1 className="text-[24px] font-semibold leading-tight text-[var(--color-text)] tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-[14px] text-[var(--color-text-muted)]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
