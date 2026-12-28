import { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { StatusLabel } from '@/components/common/StatusLabel';
import { APP_CONFIG } from '@/config/app';
import type { ComputedDayItem, CurrencyCode } from '@/types';
import { formatCurrency, paiseToInputValue, parseCurrencyInputToPaise } from '@/utils/currency';
import { formatDisplayDate } from '@/utils/dates';
import { getFriendlyErrorMessage } from '@/utils/errors';

export interface QuickSavingSheetProps {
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

/**
 * Native-style mobile bottom sheet for fast one-handed saving entry.
 * Uses a flex column with a sticky footer so mobile keyboards never cover Save Entry.
 */
export function QuickSavingSheet({
  open,
  onClose,
  day,
  currency,
  isFlexible = false,
  onSave,
  onUndo,
}: QuickSavingSheetProps) {
  const titleId = useId();
  const amountId = useId();
  const noteId = useId();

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

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open || !day) return null;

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
      setError('Amount exceeds the allowed limit.');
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
      toast.success(`Day ${day.dayNumber} saved (${formatCurrency(paise, currency)}).`);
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
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="fixed inset-0 bg-[var(--color-overlay)]"
        onClick={() => {
          if (!saving && !undoing) onClose();
        }}
      />

      <form
        onSubmit={handleSubmit}
        className="mobile-sheet-panel relative z-10 flex w-full max-h-[88dvh] flex-col bg-[var(--color-background)] border-t border-[var(--color-border)] text-[var(--color-text)]"
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[var(--color-border-strong)]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 pt-1 pb-3 border-b border-[var(--color-border)] shrink-0">
          <div className="min-w-0">
            <h2 id={titleId} className="text-[17px] font-semibold text-[var(--color-text)]">
              Day {day.dayNumber} &middot; {formatDisplayDate(day.date)}
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--color-text-muted)]">
              {isFlexible
                ? 'Flexible day — save any amount'
                : `Target: ${formatCurrency(day.targetAmount, currency)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick saving"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-[var(--color-text-muted)]">Status</span>
            <StatusLabel status={day.status} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor={amountId} className="text-[13px] font-medium text-[var(--color-text)]">
              Amount saved ({currency})
            </label>
            <input
              id={amountId}
              type="text"
              inputMode="decimal"
              maxLength={APP_CONFIG.maxAmountInputLength}
              autoFocus
              placeholder="0"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              aria-invalid={Boolean(error)}
              className={`h-12 w-full rounded-[var(--radius-md)] border bg-[var(--color-background)] px-3.5 text-[20px] font-semibold tabular-nums text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] ${
                error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border-strong)] focus:border-[var(--color-primary)]'
              }`}
            />
            {error && (
              <p role="alert" className="text-[12px] text-[var(--color-danger)]">
                {error}
              </p>
            )}
          </div>

          {!isFlexible && day.targetAmount > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAmountInput(paiseToInputValue(day.targetAmount))}
              >
                Exact ({formatCurrency(day.targetAmount, currency)})
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAmountInput(paiseToInputValue(Math.round(day.targetAmount / 2)))}
              >
                50% ({formatCurrency(Math.round(day.targetAmount / 2), currency)})
              </Button>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor={noteId} className="text-[13px] font-medium text-[var(--color-text)]">
              Note (optional)
            </label>
            <input
              id={noteId}
              type="text"
              maxLength={APP_CONFIG.maxNoteLength}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Added to savings jar"
              className="h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)]"
            />
            <span className="block text-[11px] text-[var(--color-text-muted)] text-right tabular-nums">
              {note.length}/{APP_CONFIG.maxNoteLength}
            </span>
          </div>

          {hasSavedEntry && (
            <button
              type="button"
              disabled={saving || undoing}
              onClick={handleUndo}
              className="text-[13px] font-medium text-[var(--color-danger)] hover:underline cursor-pointer"
            >
              {undoing ? 'Clearing entry...' : 'Undo saved entry'}
            </button>
          )}
        </div>

        {/* Sticky action bar so keyboard never hides Save Entry */}
        <div className="shrink-0 flex items-center gap-2.5 border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 pt-3">
          <Button
            variant="outline"
            className="flex-1 h-11"
            onClick={onClose}
            disabled={saving || undoing}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-[1.5] h-11"
            loading={saving}
            disabled={undoing}
          >
            Save Entry
          </Button>
        </div>
      </form>
    </div>
  );
}
