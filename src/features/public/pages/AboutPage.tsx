import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { APP_CONFIG } from '@/config/app';
import { Button } from '@/components/ui/Button';
import { PublicPageShell } from '@/features/public/components/PublicPageShell';
import { usePageMeta } from '@/utils/seo';

export function AboutPage() {
  usePageMeta({
    title: `About ${APP_CONFIG.name} — ${APP_CONFIG.parentBrand}`,
    description: `Learn about ${APP_CONFIG.name}, a simple daily savings tracker that is a product of ${APP_CONFIG.parentBrand}.`,
    path: '/about',
  });

  return (
    <PublicPageShell
      eyebrow={APP_CONFIG.brandAttribution}
      title={`About ${APP_CONFIG.name}`}
      description={APP_CONFIG.tagline}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
        <div className="space-y-4 text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
          <p>
            <strong className="text-[var(--color-text)]">{APP_CONFIG.name}</strong> is a practical
            daily savings tracker built to help you stay consistent with the 365-Day Money Saving
            Challenge and custom savings goals, without clutter, ads, or banking connections.
          </p>
          <p>
            You decide where to keep your actual money (a bank account, recurring deposit, or cash
            envelope). {APP_CONFIG.name} simply gives you a clear daily target, a 365-day progress
            grid, monthly reports, and easy backup options.
          </p>
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[14px]">
            <strong className="text-[var(--color-text)]">Please note:</strong> {APP_CONFIG.name}{' '}
            is strictly a tracking tool. It is not a bank, wallet, or investment service, and it
            never collects, transfers, or holds real money.
          </div>
        </div>

        <aside className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 md:p-6 space-y-4">
          <div className="space-y-1.5">
            <p className="text-[14px] font-semibold text-[var(--color-primary)]">Parent Brand</p>
            <h2 className="text-[22px] font-semibold text-[var(--color-text)]">About Wit Tools</h2>
            <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed">
              {APP_CONFIG.parentBrandDescription}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <a href={APP_CONFIG.parentBrandUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline">
                Visit Wit Tools
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Button>
            </a>
            <Link to="/founder">
              <Button variant="ghost">Meet the Founder</Button>
            </Link>
          </div>
        </aside>
      </div>
    </PublicPageShell>
  );
}
