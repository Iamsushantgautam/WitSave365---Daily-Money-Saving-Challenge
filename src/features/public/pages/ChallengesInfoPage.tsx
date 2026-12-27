import { Link } from 'react-router-dom';
import { CHALLENGE_TYPE_META } from '@/config/app';
import { Button } from '@/components/ui/Button';
import type { ChallengeType } from '@/types';
import { usePageMeta } from '@/utils/seo';

const EXAMPLES: Record<ChallengeType, string> = {
  incremental: 'Day 1: ₹1 → Day 365: ₹365 | Total: ₹66,795',
  fixed: '₹100/day for 365 days | Total: ₹36,500',
  reverse: 'Day 1: ₹365 → Day 365: ₹1 | Total: ₹66,795',
  custom_incremental: 'Start ₹10, +₹5/day for 90 days | Total: ₹20,925',
  goal_based: 'Goal ₹50,000 in 180 days | ~₹278/day',
  flexible: 'Save any amount on any day toward your goal',
};

export function ChallengesInfoPage() {
  usePageMeta({
    title: 'Savings Challenges — WitSave365',
    description: 'Explore incremental, fixed daily, reverse, goal-based, and flexible savings challenges.',
    path: '/challenges',
  });

  return (
    <div className="mx-auto max-w-[1024px] px-4 md:px-6 py-8 md:py-10 space-y-6">
      <div className="border-b border-[var(--color-border)] pb-4">
        <h1 className="text-[24px] font-semibold text-[var(--color-text)]">Savings Challenges</h1>
        <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
          Every calculation uses exact integer minor units (paise) to avoid rounding errors.
        </p>
      </div>

      <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
        {(Object.keys(CHALLENGE_TYPE_META) as ChallengeType[]).map((key) => {
          const meta = CHALLENGE_TYPE_META[key];
          return (
            <section key={key} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <h2 className="text-[16px] font-semibold text-[var(--color-text)]">{meta.label}</h2>
                <p className="text-[13px] text-[var(--color-text-secondary)]">{meta.description}</p>
                <p className="text-[12px] font-medium tabular-nums text-[var(--color-primary)]">
                  Example: {EXAMPLES[key]}
                </p>
              </div>
              <Link to="/register" className="shrink-0">
                <Button variant="outline" size="sm">Start mode</Button>
              </Link>
            </section>
          );
        })}
      </div>
    </div>
  );
}
