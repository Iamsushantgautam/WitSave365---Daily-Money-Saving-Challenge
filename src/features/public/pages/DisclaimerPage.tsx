import { APP_CONFIG } from '@/config/app';
import { LegalLayout } from '@/features/public/components/LegalLayout';
import { usePageMeta } from '@/utils/seo';

export function DisclaimerPage() {
  usePageMeta({
    title: `Disclaimer — ${APP_CONFIG.name}`,
    description: `Important tracking disclaimer for ${APP_CONFIG.name}, a product of ${APP_CONFIG.parentBrand}.`,
    path: '/disclaimer',
  });

  return (
    <LegalLayout title="Disclaimer" meta="Last updated: December 2026">
      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          1. Tracking tool only (not a bank)
        </h2>
        <p>
          {APP_CONFIG.name} is strictly a manual personal savings tracker ({APP_CONFIG.brandAttribution}).
          It is not a bank, wallet, payment processor, NBFC, or deposit service. It never collects,
          transfers, invests, or holds real money.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          2. Not financial or investment advice
        </h2>
        <p>
          Challenge templates, calculators, streaks, and summaries are provided solely for personal
          organization and habit tracking. They do not constitute financial, tax, legal, or
          investment advice. Consult a qualified financial advisor before making financial
          decisions.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          3. Accuracy &amp; personal backups
        </h2>
        <p>
          While calculations use integer minor units (paise) to avoid floating-point rounding
          errors, you remain responsible for verifying your own records and bank balances. We
          encourage exporting periodic JSON or CSV backups from Settings or Reports.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          4. External services
        </h2>
        <p>
          Authentication and cloud storage are powered by Google Firebase (Spark Free Plan).
          Service availability may be subject to network conditions and cloud tier limits.
        </p>
      </section>
    </LegalLayout>
  );
}
