import type { ReactNode } from 'react';
import { Reveal } from '@/components/common/Reveal';

export interface PublicPageShellProps {
  eyebrow?: string;
  title: string;
  description?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * Shared layout for all public sub-pages: open white/dark canvas aligned to the
 * homepage's max-w-[1160px] grid, 8px radius, and consistent type scale.
 */
export function PublicPageShell({
  eyebrow,
  title,
  description,
  meta,
  actions,
  children,
}: PublicPageShellProps) {
  return (
    <div className="bg-[var(--color-background)]">
      <div className="mx-auto max-w-[1160px] px-4 md:px-6 pt-8 md:pt-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
          <div className="space-y-1.5 max-w-2xl">
            {eyebrow && (
              <p className="text-[14px] font-semibold text-[var(--color-primary)]">{eyebrow}</p>
            )}
            <h1 className="text-[24px] md:text-[32px] font-bold leading-tight tracking-tight text-[var(--color-text)]">
              {title}
            </h1>
            {description && (
              <p className="text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
                {description}
              </p>
            )}
            {meta && (
              <p className="text-[14px] text-[var(--color-text-muted)] pt-0.5">{meta}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap gap-3 shrink-0">{actions}</div>}
        </header>
      </div>

      <Reveal>
        <div className="mx-auto max-w-[1160px] px-4 md:px-6 py-6 md:py-8">{children}</div>
      </Reveal>
    </div>
  );
}
