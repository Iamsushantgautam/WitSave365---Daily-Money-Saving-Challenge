import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Download,
  LineChart,
  Lock,
  Repeat,
  SlidersHorizontal,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { CHALLENGE_TYPE_META } from '@/config/app';
import { Reveal } from '@/components/common/Reveal';
import { Button } from '@/components/ui/Button';
import { HeroSection } from '@/features/public/components/HeroSection';
import { HowItWorksStepsSection } from '@/features/public/components/HowItWorksStepsSection';
import { usePageMeta } from '@/utils/seo';
import financeAnalysisImg from '@/assets/images/finance-analysis.webp';
import piggyBankImg from '@/assets/images/savings-piggy-bank.jpg';
import type { ChallengeType } from '@/types';

const BENEFITS = [
  {
    icon: Target,
    title: 'Six challenge modes',
    desc: 'Start small with ₹1 daily increments or choose a fixed amount that fits your budget.',
  },
  {
    icon: CalendarCheck,
    title: 'Clear 365-day grid',
    desc: 'Spot completed, partial, missed, and upcoming days immediately with clear status labels.',
  },
  {
    icon: Cloud,
    title: 'Cloud-synced progress',
    desc: 'Sign in from any device to keep your savings history in sync with honest status indicators.',
  },
  {
    icon: LineChart,
    title: 'Straightforward reports',
    desc: 'Compare your target against actual savings month by month without unnecessary clutter.',
  },
  {
    icon: Download,
    title: 'Easy data backups',
    desc: 'Export CSV, Excel, JSON, or printable PDF reports and restore validated JSON backups.',
  },
  {
    icon: Lock,
    title: 'No bank linking required',
    desc: 'Track manually at your own pace — never asks for bank logins, card details, or UPI PINs.',
  },
];

const CHALLENGE_ICONS: Record<ChallengeType, typeof Target> = {
  incremental: TrendingUp,
  fixed: Repeat,
  reverse: TrendingDown,
  custom_incremental: SlidersHorizontal,
  goal_based: Target,
  flexible: Wallet,
};

const QUICK_FAQS = [
  {
    q: 'Does WitSave365 collect or hold my money?',
    a: 'No. WitSave365 is strictly a personal savings tracker. You keep your money in your own bank account, piggy bank, or cash envelope and simply record progress here.',
  },
  {
    q: 'How much do I save in the classic 365-Day Challenge?',
    a: 'Saving ₹1 on Day 1, ₹2 on Day 2, and increasing by ₹1 each day up to ₹365 totals exactly ₹66,795 over 365 days.',
  },
  {
    q: 'Can I use it for free?',
    a: 'Yes. WitSave365 runs on the Firebase Spark free tier with an optimized monthly document structure and supports full JSON export anytime.',
  },
];

const HOME_FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: QUICK_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

export function HomePage() {
  usePageMeta({
    title: 'WitSave365 — 365 Day Money Saving Challenge Tracker | Wit Tools',
    description:
      'Build a daily saving habit with WitSave365, a product of Wit Tools. Track the 365-day money saving challenge (₹66,795), custom goals, streaks, and monthly reports.',
    path: '/',
    jsonLd: HOME_FAQ_JSON_LD,
  });

  return (
    <div>
      <HeroSection />
      <HowItWorksStepsSection />

      <div className="mx-auto max-w-[1160px] px-4 md:px-6 py-6 md:py-8 space-y-8 md:space-y-10">
        {/* Section 2: Split Showcase (Text Left / Growth Chart Card Right) */}
        <Reveal>
        <section>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="space-y-4">
              <p className="text-[14px] font-semibold text-[var(--color-primary)]">
                Clear Progress
              </p>
              <h2 className="text-[24px] md:text-[32px] font-semibold leading-tight tracking-tight text-[var(--color-text)]">
                Watch your daily savings grow steadily
              </h2>
              <p className="text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
                Small deposits add up faster than expected. Track exact targets, completed days,
                streaks, and cumulative totals without clutter or guessing.
              </p>
              <div className="rounded-[8px] bg-[#dbeafe]/65 dark:bg-[#172554]/50 border border-[var(--color-border)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] text-[var(--color-text-secondary)]">
                    Classic 365-Day Total (₹1 → ₹365)
                  </p>
                  <p className="text-[22px] font-bold tabular-nums text-[var(--color-primary)]">
                    ₹66,795
                  </p>
                </div>
                <Link to="/register">
                  <Button>Start Saving</Button>
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)]">
              <img
                src={financeAnalysisImg}
                alt="Young Indian man reviewing personal savings growth charts on a laptop at a sunlit desk"
                width={1200}
                height={900}
                className="w-full h-[300px] sm:h-[360px] object-cover object-center block"
                loading="lazy"
              />

              {/* Compact exact-math cumulative overlay anchored bottom-right over calm desk area */}
              <div className="absolute right-3 bottom-3 sm:right-4 sm:bottom-4 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-3 sm:p-3.5 shadow-[0_12px_28px_-12px_rgba(15,23,42,0.28)] w-[238px] sm:w-[260px] space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                    365-Day Total
                  </span>
                  <span className="text-[16px] font-bold tabular-nums text-[var(--color-primary)] leading-none">
                    ₹66,795
                  </span>
                </div>

                {/* Exact arithmetic series polyline: S(d) = d(d+1)/2 */}
                <svg
                  viewBox="0 0 180 56"
                  className="w-full h-[52px] block"
                  role="img"
                  aria-label="Exact cumulative savings curve from Day 1 (₹1) to Day 180 (₹16,290) to Day 365 (₹66,795)"
                >
                  <line x1="0" y1="28" x2="180" y2="28" stroke="var(--color-border)" strokeDasharray="3 3" />
                  <line x1="0" y1="52" x2="180" y2="52" stroke="var(--color-border)" />
                  <polyline
                    className="curve-draw"
                    points="4,52 31.9,50.7 60.2,46.8 88.6,40.3 116.9,31.2 145.3,19.6 176,4"
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="4" cy="52" r="3" fill="var(--color-primary)" />
                  <circle cx="88.6" cy="40.3" r="3" fill="var(--color-primary)" />
                  <circle cx="176" cy="4" r="3.5" fill="var(--color-primary)" />
                </svg>

                <div className="flex items-center justify-between gap-1 text-[12px] font-medium text-[var(--color-text-secondary)] tabular-nums">
                  <span>D1 · ₹1</span>
                  <span>D180 · ₹16,290</span>
                  <span>D365</span>
                </div>
              </div>
            </div>
          </div>
        </section>
        </Reveal>

        {/* Section 3: Split Showcase (Progress Ring Left / Feature Checklist Right) */}
        <Reveal>
        <section>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="order-2 md:order-1 relative overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)]">
              <img
                src={piggyBankImg}
                alt="Smiling man placing a coin into a blue and white piggy bank on a desk"
                className="w-full h-[300px] sm:h-[360px] object-cover object-center block"
                loading="lazy"
              />

              {/* Compact milestone ring overlay anchored bottom-right so subject & piggy bank stay clear */}
              <div className="absolute right-3 bottom-3 sm:right-4 sm:bottom-4 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-3 sm:p-3.5 shadow-[0_12px_28px_-12px_rgba(15,23,42,0.28)] flex items-center gap-3 max-w-[230px]">
                <div className="relative h-[68px] w-[68px] shrink-0">
                  <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="60"
                      cy="60"
                      r="48"
                      fill="none"
                      stroke="var(--color-surface-hover)"
                      strokeWidth="12"
                    />
                    <circle
                      className="ring-draw"
                      cx="60"
                      cy="60"
                      r="48"
                      fill="none"
                      stroke="var(--color-primary)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray="301.6"
                      strokeDashoffset="75.4"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[14px] font-bold tabular-nums text-[var(--color-text)]">
                      75%
                    </span>
                  </div>
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="text-[14px] font-semibold text-[var(--color-text)] leading-tight">
                    Built-in Milestones
                  </p>
                  <div className="flex flex-wrap gap-1 text-[12px] font-medium">
                    <span className="rounded-full bg-[var(--color-success-light)] text-[var(--color-success)] px-2 py-0.5">
                      Streaks
                    </span>
                    <span className="rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] px-2 py-0.5">
                      Reports
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 md:order-2 space-y-4">
              <p className="text-[14px] font-semibold text-[var(--color-primary)]">
                Built for Consistency
              </p>
              <h2 className="text-[24px] md:text-[32px] font-semibold leading-tight tracking-tight text-[var(--color-text)]">
                Smart features for everyday saving habits
              </h2>
              <p className="text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
                Everything you need to plan, log, and back up your savings goals across phone and
                desktop — installable right to your home screen as a PWA.
              </p>
              <ul className="space-y-2.5 text-[14px] text-[var(--color-text-secondary)]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-[18px] w-[18px] text-[var(--color-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Six flexible challenge modes with exact paise-level math</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-[18px] w-[18px] text-[var(--color-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Interactive 365-day grid and filterable list tracker</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-[18px] w-[18px] text-[var(--color-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Export CSV, Excel, JSON backups, and printable PDF reports</span>
                </li>
              </ul>
              <div className="pt-1">
                <Link to="/register">
                  <Button>Create Free Account</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
        </Reveal>

        {/* Available Challenges */}
        <Reveal>
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-[14px] font-semibold text-[var(--color-primary)]">
                Challenge Modes
              </p>
              <h2 className="mt-1.5 text-[24px] md:text-[32px] font-semibold leading-tight tracking-tight text-[var(--color-text)]">
                Available saving challenges
              </h2>
              <p className="mt-2 text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
                Switch between structured plans and flexible daily tracking to match your income
                and saving goals.
              </p>
            </div>
            <Link
              to="/challenges"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--color-primary)] hover:underline shrink-0"
            >
              View all modes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] overflow-hidden">
            {/* Desktop column header */}
            <div
              aria-hidden="true"
              className="hidden md:grid md:grid-cols-[minmax(0,250px)_1fr_190px] items-center gap-6 border-b border-[var(--color-border)] bg-[#eff6ff] dark:bg-[#172554]/45 px-6 py-3 text-[14px] font-semibold text-[var(--color-text-secondary)]"
            >
              <span>Challenge Mode</span>
              <span>How It Works</span>
              <span className="text-right">Typical Duration</span>
            </div>

            <div className="divide-y divide-[var(--color-border)]">
              {(Object.keys(CHALLENGE_TYPE_META) as ChallengeType[]).map((key) => {
                const meta = CHALLENGE_TYPE_META[key];
                const Icon = CHALLENGE_ICONS[key];
                const durationText =
                  key === 'incremental' || key === 'reverse'
                    ? '365 days (customizable)'
                    : '7 to 365+ days';

                return (
                  <Link
                    key={key}
                    to="/challenges"
                    className="grid grid-cols-1 md:grid-cols-[minmax(0,250px)_1fr_190px] items-start md:items-center gap-2.5 md:gap-6 px-4 py-4 md:px-6 md:py-4 transition-colors hover:bg-[var(--color-surface)] group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span className="text-[16px] font-semibold text-[var(--color-text)] group-hover:text-[var(--color-primary)] transition-colors">
                        {meta.label}
                      </span>
                    </div>

                    <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed pl-12 md:pl-0">
                      {meta.description}
                    </p>

                    <div className="pl-12 md:pl-0 md:text-right text-[14px] font-medium text-[var(--color-text-muted)] tabular-nums whitespace-nowrap">
                      {durationText}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
        </Reveal>

      {/* Key Benefits */}
      <Reveal>
      <section>
        <div className="max-w-2xl mb-8">
          <p className="text-[14px] font-semibold text-[var(--color-primary)]">
            Why WitSave365
          </p>
          <h2 className="mt-1.5 text-[24px] md:text-[32px] font-semibold leading-tight tracking-tight text-[var(--color-text)]">
            Key benefits built for daily consistency
          </h2>
          <p className="mt-2 text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
            Practical tools to plan your target, record every deposit, and keep your data safely
            backed up without clutter.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex flex-col gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] p-5 transition-colors hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-surface)]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--color-primary-light)] text-[var(--color-primary)] shrink-0">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h3 className="text-[16px] font-semibold text-[var(--color-text)] leading-snug">
                    {b.title}
                  </h3>
                  <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed">
                    {b.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </Reveal>

      {/* FAQ */}
      <Reveal>
      <section>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_1fr] gap-8 lg:gap-12 items-start">
          <div className="space-y-3">
            <p className="text-[14px] font-semibold text-[var(--color-primary)]">
              FAQ
            </p>
            <h2 className="text-[24px] md:text-[32px] font-semibold leading-tight tracking-tight text-[var(--color-text)]">
              Frequently asked questions
            </h2>
            <p className="text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
              Quick answers about how tracking works, challenge totals, privacy, and free cloud
              sync.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/faq"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--color-primary)] hover:underline"
              >
                View all FAQs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="text-[14px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:underline"
              >
                Contact support
              </Link>
            </div>
          </div>

          <div className="faq-list">
            {QUICK_FAQS.map((item) => (
              <details key={item.q} className="faq-item">
                <summary className="faq-trigger">
                  <span>{item.q}</span>
                  <span className="faq-icon" aria-hidden="true">
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </summary>
                <p className="faq-answer">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      </Reveal>
      </div>
    </div>
  );
}
