import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { APP_CONFIG, CHALLENGE_TYPE_META, DURATION_PRESETS } from '@/config/app';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { ChallengeType } from '@/types';
import { formatCurrency, parseCurrencyInputToPaise } from '@/utils/currency';
import { getChallengePreview } from '@/utils/savings';

const TYPE_OPTIONS = (Object.keys(CHALLENGE_TYPE_META) as ChallengeType[]).map((key) => ({
  value: key,
  label: CHALLENGE_TYPE_META[key].label,
}));

export interface SavingsCalculatorProps {
  compact?: boolean;
}

export function SavingsCalculator({ compact = false }: SavingsCalculatorProps) {
  const [type, setType] = useState<ChallengeType>('incremental');
  const [duration, setDuration] = useState<number>(365);
  const [startingRupees, setStartingRupees] = useState<string>('1');
  const [incrementRupees, setIncrementRupees] = useState<string>('1');
  const [fixedRupees, setFixedRupees] = useState<string>('100');
  const [goalRupees, setGoalRupees] = useState<string>('50000');

  const preview = useMemo(() => {
    const parseSafePaise = (raw: string): number => {
      const parsed = parseCurrencyInputToPaise(raw);
      if (parsed === null) return 0;
      return Math.min(APP_CONFIG.maxAmountPaise, parsed);
    };

    const safeDuration = Math.max(
      1,
      Math.min(APP_CONFIG.maxDurationDays, Math.floor(Number(duration) || 1))
    );

    const raw = getChallengePreview({
      type,
      duration: safeDuration,
      startingAmount:
        type === 'incremental' || type === 'reverse' || type === 'custom_incremental'
          ? parseSafePaise(startingRupees)
          : 0,
      dailyIncrement:
        type === 'incremental' || type === 'reverse' || type === 'custom_incremental'
          ? parseSafePaise(incrementRupees)
          : 0,
      fixedAmount: type === 'fixed' ? parseSafePaise(fixedRupees) : 0,
      targetAmount: type === 'goal_based' || type === 'flexible' ? parseSafePaise(goalRupees) : 0,
    });

    return {
      ...raw,
      totalTarget: Math.min(APP_CONFIG.maxAmountPaise, Math.max(0, raw.totalTarget)),
    };
  }, [type, duration, startingRupees, incrementRupees, fixedRupees, goalRupees]);

  return (
    <div className="border-y border-[var(--color-border)] py-5">
      <div className={`grid grid-cols-1 gap-6 ${compact ? 'lg:grid-cols-[1fr_320px]' : 'lg:grid-cols-[1fr_380px]'}`}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Challenge mode"
              value={type}
              options={TYPE_OPTIONS}
              onChange={(e) => {
                const next = e.target.value as ChallengeType;
                setType(next);
                if (next === 'incremental' || next === 'reverse') {
                  setStartingRupees('1');
                  setIncrementRupees('1');
                }
              }}
            />
            <Input
              label="Duration (days)"
              type="number"
              min={1}
              max={APP_CONFIG.maxDurationDays}
              step={1}
              inputMode="numeric"
              value={String(duration)}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (!Number.isFinite(n)) {
                  setDuration(1);
                  return;
                }
                setDuration(Math.max(1, Math.min(APP_CONFIG.maxDurationDays, Math.floor(n))));
              }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Duration presets">
            {DURATION_PRESETS.map((preset) => {
              const isSelected = duration === preset;
              return (
                <Button
                  key={preset}
                  variant={isSelected ? 'primary' : 'outline'}
                  size="sm"
                  aria-pressed={isSelected}
                  onClick={() => setDuration(preset)}
                >
                  {preset} days
                </Button>
              );
            })}
          </div>

          {(type === 'incremental' || type === 'reverse' || type === 'custom_incremental') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label={type === 'reverse' ? 'Final day amount (₹)' : 'Starting amount (₹)'}
                type="text"
                inputMode="decimal"
                maxLength={APP_CONFIG.maxAmountInputLength}
                value={startingRupees}
                onChange={(e) => setStartingRupees(e.target.value)}
              />
              <Input
                label="Daily step increment (₹)"
                type="text"
                inputMode="decimal"
                maxLength={APP_CONFIG.maxAmountInputLength}
                value={incrementRupees}
                onChange={(e) => setIncrementRupees(e.target.value)}
              />
            </div>
          )}

          {type === 'fixed' && (
            <Input
              label="Fixed daily amount (₹)"
              type="text"
              inputMode="decimal"
              maxLength={APP_CONFIG.maxAmountInputLength}
              value={fixedRupees}
              onChange={(e) => setFixedRupees(e.target.value)}
            />
          )}

          {(type === 'goal_based' || type === 'flexible') && (
            <Input
              label="Target savings goal (₹)"
              type="text"
              inputMode="decimal"
              maxLength={APP_CONFIG.maxAmountInputLength}
              value={goalRupees}
              onChange={(e) => setGoalRupees(e.target.value)}
            />
          )}

          <p className="text-[12px] text-[var(--color-text-muted)]">
            {CHALLENGE_TYPE_META[type].description}
          </p>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6 border-[var(--color-border)]">
          <div className="space-y-3">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
                Projected Total Savings
              </p>
              <p className="mt-1 text-[28px] font-semibold tabular-nums leading-tight text-[var(--color-primary)]">
                {formatCurrency(preview.totalTarget, 'INR')}
              </p>
            </div>

            <dl className="divide-y divide-[var(--color-border)] text-[13px]">
              <div className="flex items-center justify-between py-2">
                <dt className="text-[var(--color-text-muted)]">Day 1 target</dt>
                <dd className="font-medium tabular-nums text-[var(--color-text)]">
                  {type === 'flexible' ? 'Any amount' : formatCurrency(preview.day1, 'INR')}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[var(--color-text-muted)]">Day {duration} target</dt>
                <dd className="font-medium tabular-nums text-[var(--color-text)]">
                  {type === 'flexible' ? 'Any amount' : formatCurrency(preview.lastDay, 'INR')}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[var(--color-text-muted)]">Average per day</dt>
                <dd className="font-medium tabular-nums text-[var(--color-text)]">
                  {formatCurrency(preview.averageDaily, 'INR')}
                </dd>
              </div>
            </dl>
          </div>

          <Link to="/register">
            <Button fullWidth>
              Start this challenge
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
