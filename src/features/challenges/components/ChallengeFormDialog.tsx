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
import { formatCurrency, fromPaise, parseCurrencyInputToPaise, toPaise } from '@/utils/currency';
import { addDaysToDateString, computeInclusiveDuration, getTodayInTimezone } from '@/utils/dates';
import { isValidIsoDate } from '@/lib/firebase/validation';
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
  const [duration, setDuration] = useState<string>('365');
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
      setDuration(String(editing.duration));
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
      setDuration('365');
      setTargetDate(addDaysToDateString(defaultToday, 364));
      setStartingInput('1');
      setIncrementInput('1');
      setFixedInput('100');
      setGoalInput('50000');
    }
  }, [open, editing, defaultToday]);

  const effectiveDuration = useMemo(() => {
    if (type === 'goal_based') {
      if (!isValidIsoDate(startDate) || !isValidIsoDate(targetDate)) return 1;
      return Math.max(1, Math.min(APP_CONFIG.maxDurationDays, computeInclusiveDuration(startDate, targetDate)));
    }
    const parsed = Number(duration);
    if (!Number.isFinite(parsed)) return 1;
    return Math.max(1, Math.min(APP_CONFIG.maxDurationDays, Math.floor(parsed)));
  }, [type, startDate, targetDate, duration]);

  const calcInput = useMemo(() => {
    const parseSafePaise = (raw: string): number => {
      const parsed = parseCurrencyInputToPaise(raw);
      if (parsed === null) return 0;
      return Math.min(APP_CONFIG.maxAmountPaise, parsed);
    };

    const startPaise =
      type === 'incremental' || type === 'reverse' || type === 'custom_incremental'
        ? parseSafePaise(startingInput)
        : 0;
    const incPaise =
      type === 'incremental' || type === 'reverse' || type === 'custom_incremental'
        ? parseSafePaise(incrementInput)
        : 0;
    const fixedPaise = type === 'fixed' ? parseSafePaise(fixedInput) : 0;
    const goalPaise =
      type === 'goal_based' || type === 'flexible' ? parseSafePaise(goalInput) : 0;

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

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (trimmedName.length < APP_CONFIG.minChallengeNameLength) {
      setError(`Challenge name must be at least ${APP_CONFIG.minChallengeNameLength} characters.`);
      return;
    }
    if (trimmedName.length > APP_CONFIG.maxChallengeNameLength) {
      setError(`Challenge name must be ${APP_CONFIG.maxChallengeNameLength} characters or fewer.`);
      return;
    }
    if (trimmedDescription.length > APP_CONFIG.maxChallengeDescriptionLength) {
      setError(`Description cannot exceed ${APP_CONFIG.maxChallengeDescriptionLength} characters.`);
      return;
    }
    if (!isValidIsoDate(startDate)) {
      setError('Please choose a valid start date.');
      return;
    }

    let finalDuration: number;
    if (type === 'goal_based') {
      if (!isValidIsoDate(targetDate)) {
        setError('Please choose a valid target completion date.');
        return;
      }
      if (targetDate < startDate) {
        setError('Target completion date cannot be earlier than the start date.');
        return;
      }
      finalDuration = computeInclusiveDuration(startDate, targetDate);
    } else {
      if (!/^\d+$/.test(duration.trim())) {
        setError(`Duration must be a whole number between 1 and ${APP_CONFIG.maxDurationDays} days.`);
        return;
      }
      finalDuration = Number(duration);
    }

    if (
      !Number.isInteger(finalDuration) ||
      finalDuration < 1 ||
      finalDuration > APP_CONFIG.maxDurationDays
    ) {
      setError(`Duration must be between 1 and ${APP_CONFIG.maxDurationDays} days.`);
      return;
    }

    let startingAmount = 0;
    let dailyIncrement = 0;
    let fixedAmount = 0;
    let goalAmount = 0;

    if (type === 'incremental' || type === 'reverse' || type === 'custom_incremental') {
      const parsedStart = parseCurrencyInputToPaise(startingInput);
      const parsedInc = parseCurrencyInputToPaise(incrementInput);
      if (parsedStart === null) {
        setError('Enter a valid non-negative starting amount (up to 2 decimal places).');
        return;
      }
      if (parsedInc === null) {
        setError('Enter a valid non-negative daily increment (up to 2 decimal places).');
        return;
      }
      if (parsedStart > APP_CONFIG.maxAmountPaise || parsedInc > APP_CONFIG.maxAmountPaise) {
        setError('Amount exceeds the maximum allowed limit.');
        return;
      }
      startingAmount = parsedStart;
      dailyIncrement = parsedInc;
    } else if (type === 'fixed') {
      const parsedFixed = parseCurrencyInputToPaise(fixedInput);
      if (parsedFixed === null || parsedFixed <= 0) {
        setError('Enter a valid fixed daily amount greater than zero (up to 2 decimal places).');
        return;
      }
      if (parsedFixed > APP_CONFIG.maxAmountPaise) {
        setError('Fixed daily amount exceeds the maximum allowed limit.');
        return;
      }
      fixedAmount = parsedFixed;
    } else if (type === 'goal_based' || type === 'flexible') {
      const parsedGoal = goalInput.trim() === '' && type === 'flexible' ? 0 : parseCurrencyInputToPaise(goalInput);
      if (parsedGoal === null) {
        setError('Enter a valid target amount (up to 2 decimal places).');
        return;
      }
      if (parsedGoal > APP_CONFIG.maxAmountPaise) {
        setError('Target amount exceeds the maximum allowed limit.');
        return;
      }
      goalAmount = parsedGoal;
    }

    const computedPreview = getChallengePreview({
      type,
      duration: finalDuration,
      startingAmount,
      dailyIncrement,
      fixedAmount,
      targetAmount: goalAmount,
    });

    if (type !== 'flexible' && computedPreview.totalTarget <= 0) {
      setError('Target amount must be greater than zero.');
      return;
    }
    if (computedPreview.totalTarget > APP_CONFIG.maxAmountPaise) {
      setError('Projected total exceeds the maximum allowed limit. Please lower your amount or duration.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: trimmedName,
        description: trimmedDescription || null,
        type,
        startDate,
        duration: finalDuration,
        startingAmount,
        dailyIncrement,
        fixedAmount,
        targetAmount: computedPreview.totalTarget,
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
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
              step={1}
              inputMode="numeric"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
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
                onClick={() => setDuration(String(preset))}
                className={`px-2.5 py-1 rounded-[var(--radius-sm)] border text-[12px] font-medium cursor-pointer ${
                  Number(duration) === preset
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
              type="text"
              inputMode="decimal"
              maxLength={APP_CONFIG.maxAmountInputLength}
              value={startingInput}
              onChange={(e) => setStartingInput(e.target.value)}
            />
            <Input
              label={`Daily increment (${currency})`}
              type="text"
              inputMode="decimal"
              maxLength={APP_CONFIG.maxAmountInputLength}
              value={incrementInput}
              onChange={(e) => setIncrementInput(e.target.value)}
            />
          </div>
        )}

        {type === 'fixed' && (
          <div className="space-y-2">
            <Input
              label={`Fixed daily amount (${currency})`}
              type="text"
              inputMode="decimal"
              maxLength={APP_CONFIG.maxAmountInputLength}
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
            type="text"
            inputMode="decimal"
            maxLength={APP_CONFIG.maxAmountInputLength}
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
