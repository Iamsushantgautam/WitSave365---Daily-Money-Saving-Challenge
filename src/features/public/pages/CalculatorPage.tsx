import { SavingsCalculator } from '@/features/public/components/SavingsCalculator';
import { PublicPageShell } from '@/features/public/components/PublicPageShell';
import { usePageMeta } from '@/utils/seo';

export function CalculatorPage() {
  usePageMeta({
    title: 'Savings Challenge Calculator — WitSave365',
    description:
      'Calculate daily and total savings for the 365-day money saving challenge, fixed daily savings, reverse plans, and custom financial goals.',
    path: '/calculator',
  });

  return (
    <PublicPageShell
      eyebrow="Calculator"
      title="Savings Challenge Calculator"
      description="Plan your daily targets and total yearly savings before committing to a challenge."
    >
      <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 md:p-6">
        <SavingsCalculator />
      </div>
    </PublicPageShell>
  );
}
