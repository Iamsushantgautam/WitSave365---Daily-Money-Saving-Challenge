import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { PublicPageShell } from '@/features/public/components/PublicPageShell';
import { usePageMeta } from '@/utils/seo';

const STEPS = [
  {
    step: 'Step 1',
    title: 'Create your free account',
    body: 'Sign up with Email and Password or Google Sign-In. Your challenges and savings records are stored privately under your authenticated account in Cloud Firestore.',
  },
  {
    step: 'Step 2',
    title: 'Configure a savings challenge',
    body: 'Select the classic 365-Day Incremental Challenge (₹1 to ₹365 = ₹66,795), Fixed Daily, Reverse, Custom Incremental, Goal-Based, or Flexible mode. Choose your start date and duration.',
  },
  {
    step: 'Step 3',
    title: 'Record savings daily',
    body: 'Keep real money in your preferred bank account, recurring deposit, or cash jar. Each day, open the interactive grid or table to log the actual amount saved and an optional note.',
  },
  {
    step: 'Step 4',
    title: 'Stay consistent with streaks & milestones',
    body: 'Track completed, partial, extra-saved, missed, and pending days. Dynamic streaks and milestones reflect real recorded data with zero gamified clutter.',
  },
  {
    step: 'Step 5',
    title: 'Analyze and back up anytime',
    body: 'Inspect monthly summaries on the Reports page, export CSV, Excel, JSON, or printable PDF reports, and restore backups safely whenever needed.',
  },
];

export function HowItWorksPage() {
  usePageMeta({
    title: 'How It Works — WitSave365',
    description: 'Learn how to build a consistent daily saving habit using WitSave365.',
    path: '/how-it-works',
  });

  return (
    <PublicPageShell
      eyebrow="Guide"
      title="How It Works"
      description="Five simple steps to turn small daily deposits into meaningful yearly savings."
      actions={
        <>
          <Link to="/register">
            <Button>Create Free Account</Button>
          </Link>
          <Link to="/calculator">
            <Button variant="outline">Open Calculator</Button>
          </Link>
        </>
      }
    >
      <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] divide-y divide-[var(--color-border)] overflow-hidden">
        {STEPS.map((s) => (
          <section
            key={s.title}
            className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-2 md:gap-6 p-5 md:p-6 items-start"
          >
            <span className="text-[14px] font-semibold text-[var(--color-primary)]">
              {s.step}
            </span>
            <div className="space-y-1">
              <h2 className="text-[18px] font-semibold text-[var(--color-text)]">{s.title}</h2>
              <p className="text-[16px] text-[var(--color-text-secondary)] leading-relaxed max-w-3xl">
                {s.body}
              </p>
            </div>
          </section>
        ))}
      </div>
    </PublicPageShell>
  );
}
