import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Flame,
  Lightbulb,
  TrendingUp,
  User,
} from 'lucide-react';
import { Reveal } from '@/components/common/Reveal';

const IN_FMT = new Intl.NumberFormat('en-IN');

function GoogleGIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.96H1.29v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.1c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

type PlanKey = 'incremental' | 'fixed100' | 'fixed50';

/**
 * Interconnected 3-step SaaS showcase matching the soft floating-card reference design,
 * with dotted SVG flow connectors, an interactive duration slider, and dark-mode support.
 */
export function HowItWorksStepsSection() {
  const [days, setDays] = useState(365);
  const [selectedPlan, setSelectedPlan] = useState<PlanKey>('incremental');

  const incTotal = Math.round((days * (days + 1)) / 2);
  const fixed100Total = days * 100;
  const fixed50Total = days * 50;

  return (
    <section className="relative overflow-hidden bg-[var(--color-background)] pt-8 pb-4 md:pt-10 md:pb-6 px-4 md:px-6">
      <Reveal>
        <div className="mx-auto max-w-[1160px]">
          {/* Centered Header */}
          <div className="text-center max-w-2xl mx-auto mb-6 md:mb-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c7d2fe] dark:border-[#3730a3] bg-white/90 dark:bg-[#1e1b4b]/60 px-3.5 py-1 text-[12px] font-semibold uppercase tracking-wider text-[#4338ca] dark:text-[#a5b4fc] shadow-[0_2px_8px_rgba(67,56,202,0.08)]">
              <Lightbulb className="h-3.5 w-3.5 text-[#eab308]" aria-hidden="true" />
              How It Works
            </span>

            <h2 className="mt-4 text-[26px] md:text-[34px] font-bold leading-tight tracking-tight text-[var(--color-text)]">
              Start saving in 3 simple steps
            </h2>

            <p className="mt-2.5 text-[16px] text-[var(--color-text-secondary)] leading-relaxed">
              Build a consistent savings habit with guided challenges and automated tracking.
            </p>
          </div>

          {/* Three Interconnected Steps */}
          <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 items-start">
            {/* Flowing Dotted Connector 1 -> 2 (Desktop only) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 110 64"
              fill="none"
              className="hidden lg:block pointer-events-none absolute left-[30.5%] top-[98px] w-[9%] max-w-[92px] h-16 z-0 text-[#94a3b8] dark:text-[#475569]"
            >
              <circle cx="6" cy="52" r="3" fill="currentColor" opacity="0.6" />
              <path
                d="M10 52 C 42 52, 42 12, 92 12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <path
                d="M86 6 L94 12 L86 18"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Flowing Dotted Connector 2 -> 3 (Desktop only) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 110 64"
              fill="none"
              className="hidden lg:block pointer-events-none absolute left-[64%] top-[98px] w-[9%] max-w-[92px] h-16 z-0 text-[#94a3b8] dark:text-[#475569]"
            >
              <circle cx="6" cy="52" r="3" fill="currentColor" opacity="0.6" />
              <path
                d="M10 52 C 42 52, 42 12, 92 12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <path
                d="M86 6 L94 12 L86 18"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* ================= STEP 1 ================= */}
            <article className="relative z-10 flex flex-col">
              {/* Visual Stage */}
              <div className="relative flex items-center justify-center lg:h-[260px] pt-4 pb-2 px-2">
                {/* Soft tilted pastel backing card */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-8 top-6 bottom-6 -rotate-3 rounded-[14px] bg-[#e0e7ff]/65 dark:bg-[#1e1b4b]/50"
                />

                {/* Floating Signup UI Card */}
                <div className="relative w-full max-w-[272px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)] p-4 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.16)] space-y-2.5">
                  {/* Floating "Connected & Synced" Pill */}
                  <span className="absolute -top-3.5 -right-3 inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-1 text-[12px] font-medium text-[var(--color-success)] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.14)] whitespace-nowrap">
                    <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                    Connected &amp; Synced
                  </span>

                  {/* Floating Mini Avatar */}
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline-flex absolute -right-5 top-14 h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--color-background)] bg-[#dbeafe] text-[#1d4ed8] shadow-[0_6px_14px_-4px_rgba(29,78,216,0.28)]"
                  >
                    <User className="h-4 w-4" />
                  </span>

                  <p className="text-[14px] font-semibold text-[var(--color-text)] pt-0.5">
                    Create free account
                  </p>

                  <div className="h-8 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 flex items-center justify-between text-[12px] text-[var(--color-text-muted)]">
                    <span>Full Name</span>
                    <User className="h-3.5 w-3.5 text-[#4f46e5]/70" aria-hidden="true" />
                  </div>

                  <div className="h-8 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 flex items-center justify-between text-[12px] text-[var(--color-text-muted)]">
                    <span>Email Address</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                  </div>

                  <div className="h-8 rounded-[8px] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2.5 flex items-center justify-center gap-2 text-[12px] font-medium text-[var(--color-text)]">
                    <GoogleGIcon />
                    <span>Continue with Google</span>
                  </div>

                  <div className="h-9 rounded-[8px] bg-[#1d4ed8] text-white flex items-center justify-center gap-1.5 text-[12px] font-semibold">
                    <span>Create account</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </div>
              </div>

              {/* Bottom Content */}
              <div className="mt-2.5 flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6366f1] to-[#4338ca] text-[14px] font-bold text-white ring-4 ring-[#e0e7ff] dark:ring-[#312e81]/60 tabular-nums">
                  01
                </span>
                <div className="space-y-1.5 min-w-0">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#4f46e5] dark:text-[#a5b4fc]">
                    Get Started
                  </p>
                  <h3 className="text-[18px] font-bold text-[var(--color-text)] leading-snug">
                    Create your account
                  </h3>
                  <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed">
                    Sign up with email or Google in seconds. Keep your records securely synced
                    across all your devices.
                  </p>
                  <Link
                    to="/register"
                    className="group inline-flex items-center gap-1 pt-1 text-[14px] font-semibold text-[var(--color-primary)] hover:underline underline-offset-4"
                  >
                    <span>Sign up free</span>
                    <ArrowRight className="btn-nudge-icon h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {/* ================= STEP 2 ================= */}
            <article className="relative z-10 flex flex-col">
              {/* Visual Stage */}
              <div className="relative flex items-center justify-center lg:h-[260px] pt-4 pb-2 px-2">
                {/* Soft tilted sky-blue backing card */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-6 top-6 bottom-6 rotate-2 rounded-[14px] bg-[#dbeafe]/75 dark:bg-[#172554]/60"
                />

                {/* Floating Interactive Challenge Card */}
                <div className="relative w-full max-w-[300px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.16)] space-y-2">
                  {/* Most Popular Badge */}
                  <span className="absolute -top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#fef3c7] dark:bg-[#451a03] border border-[#fcd34d] dark:border-[#b45309] px-2.5 py-0.5 text-[12px] font-semibold text-[#b45309] dark:text-[#fcd34d] shadow-sm whitespace-nowrap">
                    <Flame className="h-3 w-3 text-[#ea580c] dark:text-[#fb923c]" aria-hidden="true" />
                    Most Popular
                  </span>

                  {/* Active Incremental Plan Option */}
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('incremental')}
                    className={`w-full text-left rounded-[8px] border p-2.5 transition-all cursor-pointer ${
                      selectedPlan === 'incremental'
                        ? 'border-[#3b82f6] bg-gradient-to-r from-[#eff6ff] via-[#f5f3ff] to-[#fefce8] dark:from-[#172554] dark:via-[#1e1b4b] dark:to-[#1e293b]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <TrendingUp className="h-3.5 w-3.5 text-[#1d4ed8] dark:text-[#60a5fa] shrink-0" aria-hidden="true" />
                          <p className="text-[12px] font-bold text-[var(--color-text)] truncate">
                            Incremental: ₹1 → ₹{days}
                          </p>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[var(--color-text-secondary)] tabular-nums">
                          {days} Days &middot; ₹{IN_FMT.format(incTotal)} Target
                        </p>
                      </div>
                      <svg
                        viewBox="0 0 46 22"
                        className="h-6 w-11 shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          d="M2 20 Q 16 18 24 12 T 44 2"
                          fill="none"
                          stroke="#4f46e5"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </button>

                  {/* Fixed ₹100/day */}
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('fixed100')}
                    className={`w-full flex items-center justify-between gap-2 rounded-[8px] border px-2.5 py-2 text-[12px] transition-colors cursor-pointer ${
                      selectedPlan === 'fixed100'
                        ? 'border-[#3b82f6] bg-[#eff6ff] dark:bg-[#172554]/70 font-semibold'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <span className="text-[var(--color-text)] truncate">Fixed ₹100/day</span>
                    <span className="font-semibold tabular-nums text-[var(--color-text-secondary)] shrink-0">
                      ₹{IN_FMT.format(fixed100Total)}
                    </span>
                  </button>

                  {/* Fixed ₹50/day */}
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('fixed50')}
                    className={`w-full flex items-center justify-between gap-2 rounded-[8px] border px-2.5 py-2 text-[12px] transition-colors cursor-pointer ${
                      selectedPlan === 'fixed50'
                        ? 'border-[#3b82f6] bg-[#eff6ff] dark:bg-[#172554]/70 font-semibold'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <span className="text-[var(--color-text)] truncate">Fixed ₹50/day</span>
                    <span className="font-semibold tabular-nums text-[var(--color-text-secondary)] shrink-0">
                      ₹{IN_FMT.format(fixed50Total)}
                    </span>
                  </button>

                  {/* Mini Interactive Duration Slider Pill */}
                  <div className="pt-1 flex justify-end">
                    <label className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-1.5 shadow-[0_6px_14px_-6px_rgba(15,23,42,0.16)] w-full">
                      <span className="text-[12px] font-medium text-[var(--color-text-secondary)] tabular-nums whitespace-nowrap">
                        {days}d
                      </span>
                      <input
                        type="range"
                        min={30}
                        max={365}
                        step={5}
                        value={days}
                        onChange={(e) => setDays(Number(e.target.value))}
                        aria-label="Preview challenge duration in days"
                        className="step-mini-slider w-full cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Bottom Content */}
              <div className="mt-2.5 flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-[14px] font-bold text-white ring-4 ring-[#dbeafe] dark:ring-[#1e3a8a]/60 tabular-nums">
                  02
                </span>
                <div className="space-y-1.5 min-w-0">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#2563eb] dark:text-[#60a5fa]">
                    Pick Your Goal
                  </p>
                  <h3 className="text-[18px] font-bold text-[var(--color-text)] leading-snug">
                    Choose a challenge
                  </h3>
                  <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed">
                    Pick Incremental, Fixed Daily, Reverse, Goal-Based, or Flexible savings targets.
                  </p>
                  <Link
                    to="/challenges"
                    className="group inline-flex items-center gap-1 pt-1 text-[14px] font-semibold text-[var(--color-primary)] hover:underline underline-offset-4"
                  >
                    <span>Compare challenges</span>
                    <ArrowRight className="btn-nudge-icon h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {/* ================= STEP 3 ================= */}
            <article className="relative z-10 flex flex-col">
              {/* Visual Stage */}
              <div className="relative flex items-center justify-center lg:h-[260px] pt-4 pb-2 px-2">
                {/* Soft tilted mint backing card */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-6 top-10 bottom-10 -rotate-2 rounded-[14px] bg-[#dcfce7]/75 dark:bg-[#14532d]/40"
                />

                {/* Floating Deposit Tracker Card */}
                <div className="relative w-full max-w-[300px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)] p-4 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.16)] space-y-3">
                  {/* Floating Toast Pill */}
                  <span className="absolute -top-3.5 right-2 inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-1 text-[12px] font-semibold text-[var(--color-success)] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.14)] whitespace-nowrap">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    +₹7 added &middot; Keep it up!
                  </span>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="min-w-0 space-y-0.5">
                      <p className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--color-success)]">
                        <span>7-Day Streak!</span>
                        <Flame className="h-3.5 w-3.5 text-[#ea580c] dark:text-[#fb923c]" aria-hidden="true" />
                      </p>
                      <p className="text-[18px] font-bold tabular-nums text-[var(--color-text)] leading-tight">
                        Saved ₹7.00
                      </p>
                      <p className="text-[12px] text-[var(--color-text-secondary)] tabular-nums">
                        Total: ₹28 &middot; Day 7 / 365
                      </p>
                    </div>

                    {/* Progress Arc 7/365 */}
                    <div className="relative h-14 w-14 shrink-0 flex items-center justify-center">
                      <svg viewBox="0 0 48 48" className="h-14 w-14 -rotate-90" aria-hidden="true">
                        <circle
                          cx="24"
                          cy="24"
                          r="19"
                          fill="none"
                          stroke="var(--color-success-light)"
                          strokeWidth="4.5"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r="19"
                          fill="none"
                          stroke="var(--color-success)"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                          strokeDasharray="119.4"
                          strokeDashoffset="110"
                        />
                      </svg>
                      <span className="absolute text-[12px] font-bold tabular-nums text-[var(--color-text)]">
                        7d
                      </span>
                      <span className="sr-only">7 out of 365 days completed</span>
                    </div>
                  </div>

                  {/* Checked Day Chips Row */}
                  <div className="grid grid-cols-7 gap-1" aria-hidden="true">
                    {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                      <span
                        key={day}
                        className={`flex flex-col items-center justify-center gap-0.5 rounded-[6px] py-1.5 text-[12px] font-semibold tabular-nums leading-none border ${
                          day === 7
                            ? 'bg-[#16a34a] border-[#15803d] text-white'
                            : 'bg-[var(--color-success-light)] border-[var(--color-success)]/40 text-[var(--color-success)]'
                        }`}
                      >
                        <span>₹{day}</span>
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Content */}
              <div className="mt-2.5 flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#22c55e] to-[#0f766e] text-[14px] font-bold text-white ring-4 ring-[#dcfce7] dark:ring-[#14532d]/60 tabular-nums">
                  03
                </span>
                <div className="space-y-1.5 min-w-0">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#15803d] dark:text-[#4ade80]">
                    Build The Habit
                  </p>
                  <h3 className="text-[18px] font-bold text-[var(--color-text)] leading-snug">
                    Track every deposit
                  </h3>
                  <p className="text-[14px] text-[var(--color-text-secondary)] leading-relaxed">
                    Mark days complete, log partial amounts, and add quick notes as you go.
                  </p>
                  <Link
                    to="/how-it-works"
                    className="group inline-flex items-center gap-1 pt-1 text-[14px] font-semibold text-[var(--color-primary)] hover:underline underline-offset-4"
                  >
                    <span>See tracking demo</span>
                    <ArrowRight className="btn-nudge-icon h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
