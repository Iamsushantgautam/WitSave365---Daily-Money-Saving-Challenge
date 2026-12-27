import { APP_CONFIG } from '@/config/app';
import { LegalLayout } from '@/features/public/components/LegalLayout';
import { usePageMeta } from '@/utils/seo';

export function TermsPage() {
  usePageMeta({
    title: `Terms of Service — ${APP_CONFIG.name}`,
    description: `Terms of Service for ${APP_CONFIG.name}, a product of ${APP_CONFIG.parentBrand}.`,
    path: '/terms',
  });

  return (
    <LegalLayout title="Terms of Service" meta="Effective date: December 2026">
      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">1. Service scope</h2>
        <p>
          {APP_CONFIG.name} is a personal savings tracker provided as a product of{' '}
          {APP_CONFIG.parentBrand}. It does not offer financial advice, banking services,
          deposits, transfers, or investment products.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          2. Account responsibility
        </h2>
        <p>
          You are responsible for keeping your sign-in credentials secure and ensuring that the
          amounts you log reflect your personal records accurately.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          3. Service availability &amp; backups
        </h2>
        <p>
          Cloud synchronization relies on Firebase Spark free-tier infrastructure and may be
          temporarily limited if network or quota limits are reached. We recommend periodic JSON
          exports for your own personal backups.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          4. Shared authentication notice
        </h2>
        <p>
          Your account may share Firebase Authentication across multiple {APP_CONFIG.parentBrand}{' '}
          applications. Application data is strictly namespaced per app.
        </p>
      </section>
    </LegalLayout>
  );
}
