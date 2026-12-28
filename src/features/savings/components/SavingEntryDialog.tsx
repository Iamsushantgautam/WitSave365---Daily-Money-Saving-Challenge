import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StatusLabel } from '@/components/common/StatusLabel';
import { APP_CONFIG } from '@/config/app';
import type { ComputedDayItem, CurrencyCode } from '@/types';
import { formatCurrency, paiseToInputValue, parseCurrencyInputToPaise } from '@/utils/currency';
import { formatDisplayDate } from '@/utils/dates';
import { getFriendlyErrorMessage } from '@/utils/errors';

export interface SavingEntryDialogProps {
  open: boolean;
  onClose: () => void;
  day: ComputedDayItem | null;
  currency: CurrencyCode;
  isFlexible?: boolean;
  onSave: (params: {
    dayNumber: number;
    date: string;
    actualAmount: number;
    note: string;
  }) => Promise<void>;
  onUndo: (params: { dayNumber: number; date: string }) => Promise<void>;
}

export function SavingEntryDialog({
  open,
  onClose,
  day,
  currency,
  isFlexible = false,
  onSave,
  onUndo,
}: SavingEntryDialogProps) {
  const [amountInput, setAmountInput] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [undoing, setUndoing] = useState(false);

  useEffect(() => {
    if (!day || !open) return;
    if (day.actualAmount > 0) {
      setAmountInput(paiseToInputValue(day.actualAmount));
    } else if (!isFlexible && day.targetAmount > 0) {
      setAmountInput(paiseToInputValue(day.targetAmount));
    } else {
      setAmountInput('');
    }
    setNote(day.note ?? '');
    setError(null);
  }, [day, open, isFlexible]);

  if (!day) return null;

  const hasSavedEntry = day.actualAmount > 0 || day.note.trim().length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const paise = parseCurrencyInputToPaise(amountInput);
    if (paise === null) {
      setError('Enter a valid non-negative amount (up to 2 decimal places).');
      return;
    }
    if (paise > APP_CONFIG.maxAmountPaise) {
      setError('Amount exceeds the allowed maximum.');
      return;
    }
    if (note.trim().length > APP_CONFIG.maxNoteLength) {
      setError(`Note cannot exceed ${APP_CONFIG.maxNoteLength} characters.`);
      return;
    }

    setSaving(true);
    try {
      await onSave({
        dayNumber: day.dayNumber,
        date: day.date,
        actualAmount: paise,
        note,
      });
      toast.success(`Day ${day.dayNumber} updated (${formatCurrency(paise, currency)}).`);
      onClose();
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleUndo = async () => {
    setError(null);
    setUndoing(true);
    try {
      await onUndo({ dayNumber: day.dayNumber, date: day.date });
      toast.success(`Day ${day.dayNumber} cleared.`);
      onClose();
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setUndoing(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Day ${day.dayNumber} · ${formatDisplayDate(day.date)}`}
      description={
        isFlexible
          ? 'Flexible saving day — enter any amount saved.'
          : `Daily target: ${formatCurrency(day.targetAmount, currency)}`
      }
      maxWidth="sm"
    >
      <div className="mb-4 flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)] text-[13px]">
        <span className="text-[var(--color-text-muted)]">Current status</span>
        <StatusLabel status={day.status} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={`Amount saved (${currency})`}
          type="text"
          inputMode="decimal"
          maxLength={APP_CONFIG.maxAmountInputLength}
          placeholder="0"
          value={amountInput}
          onChange={(e) => setAmountInput(e.target.value)}
          error={error ?? undefined}
          autoFocus
        />

        {!isFlexible && day.targetAmount > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAmountInput(paiseToInputValue(day.targetAmount))}
              className="px-2.5 py-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[12px] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
            >
              Exact target ({formatCurrency(day.targetAmount, currency)})
            </button>
            <button
              type="button"
              onClick={() => setAmountInput(paiseToInputValue(Math.round(day.targetAmount / 2)))}
              className="px-2.5 py-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[12px] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
            >
              50% ({formatCurrency(Math.round(day.targetAmount / 2), currency)})
            </button>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="saving-note"
            className="text-[13px] font-medium text-[var(--color-text)]"
          >
            Note (optional)
          </label>
          <textarea
            id="saving-note"
            rows={2}
            maxLength={APP_CONFIG.maxNoteLength}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Deposited to RD account"
            className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] resize-none"
          />
          <span className="text-[11px] text-[var(--color-text-muted)] text-right tabular-nums">
            {note.length}/{APP_CONFIG.maxNoteLength}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          <div>
            {hasSavedEntry && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                loading={undoing}
                disabled={saving}
                onClick={handleUndo}
                className="text-[var(--color-danger)]"
              >
                Undo entry
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose} disabled={saving || undoing}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={undoing}>
              Save entry
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
