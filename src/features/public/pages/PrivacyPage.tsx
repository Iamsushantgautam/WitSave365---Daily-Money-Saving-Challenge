import { APP_CONFIG } from '@/config/app';
import { LegalLayout } from '@/features/public/components/LegalLayout';
import { usePageMeta } from '@/utils/seo';

export function PrivacyPage() {
  usePageMeta({
    title: `Privacy Policy — ${APP_CONFIG.name}`,
    description: `How ${APP_CONFIG.name} (${APP_CONFIG.brandAttribution}) collects, stores, and protects your savings tracking data.`,
    path: '/privacy',
  });

  return (
    <LegalLayout title="Privacy Policy" meta="Effective date: December 2026">
      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">1. Data we collect</h2>
        <p>
          We store only the information required to operate your account: your display name, email
          address, authentication provider profile photo URL, app preferences (currency, timezone,
          theme), and the savings challenges and daily entries you choose to record.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          2. No banking credentials
        </h2>
        <p>
          {APP_CONFIG.name} never requests, collects, or stores bank account numbers, UPI IDs,
          cards, passwords outside Firebase Authentication, or real money.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          3. Storage &amp; security
        </h2>
        <p>
          Data is stored in Google Firebase Authentication and Cloud Firestore, isolated per user
          under a strict deny-by-default security ruleset. Optional offline caching can be disabled
          from Settings on shared devices.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">4. Your rights</h2>
        <p>
          You can export your complete data in CSV, Excel, or JSON format and permanently delete
          your {APP_CONFIG.name} records at any time from Settings.
        </p>
      </section>
    </LegalLayout>
  );
}
