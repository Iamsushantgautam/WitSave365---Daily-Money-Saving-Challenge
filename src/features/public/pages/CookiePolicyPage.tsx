import { APP_CONFIG } from '@/config/app';
import { LegalLayout } from '@/features/public/components/LegalLayout';
import { usePageMeta } from '@/utils/seo';

export function CookiePolicyPage() {
  usePageMeta({
    title: `Cookie & Storage Policy — ${APP_CONFIG.name}`,
    description: `How ${APP_CONFIG.name} (${APP_CONFIG.brandAttribution}) uses browser storage, cookies, and offline caching.`,
    path: '/cookie-policy',
  });

  return (
    <LegalLayout title="Cookie & Storage Policy" meta="Effective date: December 2026">
      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          1. No advertising or tracking cookies
        </h2>
        <p>
          {APP_CONFIG.name} does not use third-party advertising networks, behavioral tracking
          cookies, or cross-site analytics cookies to profile your activity.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          2. Essential browser storage we use
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[var(--color-text)]">Authentication session:</strong> Managed
            directly by Google Firebase Authentication so you remain signed in across refreshes when
            &ldquo;Remember me&rdquo; is enabled.
          </li>
          <li>
            <strong className="text-[var(--color-text)]">Interface preferences:</strong> Local
            storage holds lightweight UI preferences such as your light/dark theme choice, last
            selected challenge ID, and dismissed PWA install tips.
          </li>
          <li>
            <strong className="text-[var(--color-text)]">Offline cache (IndexedDB):</strong> Cloud
            Firestore may cache your active challenge data in your browser&rsquo;s IndexedDB for
            faster loads and offline resilience. Avoid staying signed in on shared computers.
          </li>
          <li>
            <strong className="text-[var(--color-text)]">PWA Service Worker:</strong> Caches
            static application shell files (HTML, CSS, JS, icons) so the app launches quickly. It
            never caches private authentication or Firestore API responses.
          </li>
        </ul>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          3. Managing or clearing storage
        </h2>
        <p>
          You can clear cookies, localStorage, and IndexedDB at any time through your browser&rsquo;s
          site data settings. Clearing local browser data does not delete records already synced to
          your Cloud Firestore account.
        </p>
      </section>
    </LegalLayout>
  );
}
