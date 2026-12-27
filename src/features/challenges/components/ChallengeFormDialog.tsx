import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  APP_CONFIG,
  CHALLENGE_TYPE_META,
  DURATION_PRESETS,
  FIXED_AMOUNT_PRESETS_RUPEES,
} from '@/config/app';
import type { ChallengeRecord, ChallengeType, CurrencyCode } from '@/types';
import { formatCurrency, fromPaise, toPaise } from '@/utils/currency';
import { addDaysToDateString, computeInclusiveDuration, getTodayInTimezone } from '@/utils/dates';
import { getChallengePreview } from '@/utils/savings';
import type { CreateChallengeInput } from '@/features/challenges/services/challengeService';

const TYPE_OPTIONS = (Object.keys(CHALLENGE_TYPE_META) as ChallengeType[]).map((key) => ({
  value: key,
  label: CHALLENGE_TYPE_META[key].label,
}));

export interface ChallengeFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: CreateChallengeInput) => Promise<void>;
  editing?: ChallengeRecord | null;
  currency: CurrencyCode;
  timeZone?: string;
}

export function ChallengeFormDialog({
  open,
  onClose,
  onSubmit,
  editing,
  currency,
  timeZone,
}: ChallengeFormDialogProps) {
  const defaultToday = getTodayInTimezone(timeZone);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ChallengeType>('incremental');
  const [startDate, setStartDate] = useState(defaultToday);
  const [targetDate, setTargetDate] = useState(addDaysToDateString(defaultToday, 364));
  const [duration, setDuration] = useState<number>(365);
  const [startingInput, setStartingInput] = useState('1');
  const [incrementInput, setIncrementInput] = useState('1');
  const [fixedInput, setFixedInput] = useState('100');
  const [goalInput, setGoalInput] = useState('50000');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editing) {
      setName(editing.name);
      setDescription(editing.description ?? '');
      setType(editing.type);
      setStartDate(editing.startDate);
      setDuration(editing.duration);
      setTargetDate(addDaysToDateString(editing.startDate, editing.duration - 1));
      setStartingInput(String(fromPaise(editing.startingAmount) || 0));
      setIncrementInput(String(fromPaise(editing.dailyIncrement) || 0));
      setFixedInput(String(fromPaise(editing.fixedAmount) || 0));
      setGoalInput(String(fromPaise(editing.targetAmount) || 0));
    } else {
      setName('365-Day Money Saving Challenge');
      setDescription('');
      setType('incremental');
      setStartDate(defaultToday);
      setDuration(365);
      setTargetDate(addDaysToDateString(defaultToday, 364));
      setStartingInput('1');
      setIncrementInput('1');
      setFixedInput('100');
      setGoalInput('50000');
    }
  }, [open, editing, defaultToday]);

  const effectiveDuration = useMemo(() => {
    if (type === 'goal_based') {
      return computeInclusiveDuration(startDate, targetDate);
    }
    return Math.max(1, Math.min(APP_CONFIG.maxDurationDays, Math.floor(Number(duration) || 1)));
  }, [type, startDate, targetDate, duration]);

  const calcInput = useMemo(() => {
    const startPaise =
      type === 'incremental' || type === 'reverse' || type === 'custom_incremental'
        ? toPaise(Math.max(0, Number(startingInput) || 0))
        : 0;
    const incPaise =
      type === 'incremental' || type === 'reverse' || type === 'custom_incremental'
        ? toPaise(Math.max(0, Number(incrementInput) || 0))
        : 0;
    const fixedPaise = type === 'fixed' ? toPaise(Math.max(0, Number(fixedInput) || 0)) : 0;
    const goalPaise =
      type === 'goal_based' || type === 'flexible'
        ? toPaise(Math.max(0, Number(goalInput) || 0))
        : 0;

    return {
      type,
      duration: Math.max(1, effectiveDuration),
      startingAmount: startPaise,
      dailyIncrement: incPaise,
      fixedAmount: fixedPaise,
      targetAmount: goalPaise,
    };
  }, [type, effectiveDuration, startingInput, incrementInput, fixedInput, goalInput]);

  const preview = useMemo(() => getChallengePreview(calcInput), [calcInput]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter a challenge name.');
      return;
    }
    if (!startDate) {
      setError('Please choose a valid start date.');
      return;
    }
    if (effectiveDuration < 1 || effectiveDuration > APP_CONFIG.maxDurationDays) {
      setError(`Duration must be between 1 and ${APP_CONFIG.maxDurationDays} days.`);
      return;
    }
    if (type !== 'flexible' && preview.totalTarget <= 0) {
      setError('Target amount must be greater than zero.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        type,
        startDate,
        duration: effectiveDuration,
        startingAmount: calcInput.startingAmount,
        dailyIncrement: calcInput.dailyIncrement,
        fixedAmount: calcInput.fixedAmount,
        targetAmount: preview.totalTarget,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save challenge.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Challenge' : 'Create Savings Challenge'}
      description="Configure your saving rules. Targets update dynamically."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {editing && (
          <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-warning)] bg-[var(--color-warning-light)] px-3 py-2 text-[12px] text-[var(--color-text)]">
            <AlertTriangle className="h-4 w-4 text-[var(--color-warning)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Changing challenge settings recalculates daily targets, while your historical saved
              amounts and notes remain untouched.
            </span>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-light)] px-3 py-2 text-[13px] text-[var(--color-danger)]"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Challenge name"
            maxLength={APP_CONFIG.maxChallengeNameLength}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., 2027 Emergency Fund"
            required
          />
          <Select
            label="Challenge type"
            value={type}
            options={TYPE_OPTIONS}
            onChange={(e) => {
              const next = e.target.value as ChallengeType;
              setType(next);
              if (next === 'incremental' || next === 'reverse') {
                setStartingInput('1');
                setIncrementInput('1');
              }
            }}
          />
        </div>

        <Input
          label="Description (optional)"
          maxLength={APP_CONFIG.maxChallengeDescriptionLength}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What are you saving toward?"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Start date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />

          {type === 'goal_based' ? (
            <Input
              label="Target completion date"
              type="date"
              min={startDate}
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
            />
          ) : (
            <Input
              label="Duration (days)"
              type="number"
              min={1}
              max={APP_CONFIG.maxDurationDays}
              value={String(duration)}
              onChange={(e) => setDuration(Math.max(1, Number(e.target.value) || 1))}
              required
            />
          )}
        </div>

        {type !== 'goal_based' && (
          <div className="flex flex-wrap gap-1.5">
            {DURATION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDuration(preset)}
                className={`px-2.5 py-1 rounded-[var(--radius-sm)] border text-[12px] font-medium cursor-pointer ${
                  duration === preset
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]'
                }`}
              >
                {preset}d
              </button>
            ))}
          </div>
        )}

        {(type === 'incremental' || type === 'reverse' || type === 'custom_incremental') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={type === 'reverse' ? `Final day amount (${currency})` : `Starting amount (${currency})`}
              type="number"
              min={0}
              step="0.5"
              value={startingInput}
              onChange={(e) => setStartingInput(e.target.value)}
            />
            <Input
              label={`Daily increment (${currency})`}
              type="number"
              min={0}
              step="0.5"
              value={incrementInput}
              onChange={(e) => setIncrementInput(e.target.value)}
            />
          </div>
        )}

        {type === 'fixed' && (
          <div className="space-y-2">
            <Input
              label={`Fixed daily amount (${currency})`}
              type="number"
              min={1}
              step="1"
              value={fixedInput}
              onChange={(e) => setFixedInput(e.target.value)}
            />
            <div className="flex flex-wrap gap-1.5">
              {FIXED_AMOUNT_PRESETS_RUPEES.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setFixedInput(String(amt))}
                  className={`px-2.5 py-1 rounded-[var(--radius-sm)] border text-[12px] font-medium cursor-pointer ${
                    Number(fixedInput) === amt
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                      : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]'
                  }`}
                >
                  {formatCurrency(toPaise(amt), currency)}/day
                </button>
              ))}
            </div>
          </div>
        )}

        {(type === 'goal_based' || type === 'flexible') && (
          <Input
            label={type === 'flexible' ? `Optional target goal (${currency})` : `Target amount (${currency})`}
            type="number"
            min={0}
            step="100"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
          />
        )}

        {/* Live preview strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-[var(--color-border)] py-3 bg-[var(--color-surface)] px-3 rounded-[var(--radius-md)]">
          <div>
            <p className="text-[11px] text-[var(--color-text-muted)]">Expected total</p>
            <p className="text-[15px] font-semibold tabular-nums text-[var(--color-primary)]">
              {formatCurrency(preview.totalTarget, currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--color-text-muted)]">Duration</p>
            <p className="text-[14px] font-medium tabular-nums text-[var(--color-text)]">
              {effectiveDuration} days
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--color-text-muted)]">Day 1</p>
            <p className="text-[14px] font-medium tabular-nums text-[var(--color-text)]">
              {type === 'flexible' ? 'Flexible' : formatCurrency(preview.day1, currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--color-text-muted)]">Day {effectiveDuration}</p>
            <p className="text-[14px] font-medium tabular-nums text-[var(--color-text)]">
              {type === 'flexible' ? 'Flexible' : formatCurrency(preview.lastDay, currency)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {editing ? 'Save changes' : 'Create challenge'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
