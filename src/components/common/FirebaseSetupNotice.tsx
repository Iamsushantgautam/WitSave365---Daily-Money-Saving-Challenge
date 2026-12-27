import { Info } from 'lucide-react';
import { getMissingFirebaseEnvKeys } from '@/config/env';

export function FirebaseSetupNotice() {
  const missing = getMissingFirebaseEnvKeys();
  if (missing.length === 0) return null;

  return (
    <div
      role="alert"
      className="border border-[var(--color-warning)] bg-[var(--color-warning-light)] rounded-[var(--radius-md)] p-4 text-[13px] text-[var(--color-text)]"
    >
      <div className="flex items-start gap-2.5">
        <Info
          className="h-[18px] w-[18px] text-[var(--color-warning)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1.5 min-w-0">
          <p className="font-semibold">Firebase environment variables required</p>
          <p className="text-[var(--color-text-secondary)]">
            Authentication and cloud sync require your WitSave365 Firebase web configuration in{' '}
            <code className="px-1 py-0.5 rounded bg-[var(--color-background)] border border-[var(--color-border)] text-[12px]">
              .env.local
            </code>
            . Copy{' '}
            <code className="px-1 py-0.5 rounded bg-[var(--color-background)] border border-[var(--color-border)] text-[12px]">
              .env.example
            </code>{' '}
            to{' '}
            <code className="px-1 py-0.5 rounded bg-[var(--color-background)] border border-[var(--color-border)] text-[12px]">
              .env.local
            </code>{' '}
            and set:
          </p>
          <ul className="list-disc pl-5 text-[12px] text-[var(--color-text-secondary)] space-y-0.5">
            {missing.map((key) => (
              <li key={key}>
                <code>{key}</code>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
