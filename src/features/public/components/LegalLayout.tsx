import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { APP_CONFIG } from '@/config/app';
import { PublicPageShell } from '@/features/public/components/PublicPageShell';

const LEGAL_LINKS = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/cookie-policy', label: 'Cookie Policy' },
  { to: '/disclaimer', label: 'Disclaimer' },
] as const;

export interface LegalLayoutProps {
  title: string;
  meta: string;
  children: ReactNode;
}

export function LegalLayout({ title, meta, children }: LegalLayoutProps) {
  return (
    <PublicPageShell eyebrow={`Legal · ${APP_CONFIG.parentBrand}`} title={title} meta={meta}>
      <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
        <nav
          aria-label="Legal pages"
          className="flex flex-wrap lg:flex-col gap-2 lg:gap-1 lg:sticky lg:top-[calc(var(--header-height)+24px)]"
        >
          {LEGAL_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-[8px] text-[14px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <article className="space-y-6 text-[16px] text-[var(--color-text-secondary)] leading-relaxed max-w-[740px]">
          {children}
        </article>
      </div>
    </PublicPageShell>
  );
}
