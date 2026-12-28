import { CURRENCY_OPTIONS } from '@/config/app';
import type { CurrencyCode } from '@/types';

/**
 * Convert a major currency unit (e.g. rupees) into integer minor units (paise).
 * Rounds safely using Math.round after scaling to eliminate floating-point drift.
 */
export function toPaise(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount * 100);
}

/**
 * Convert integer minor units (paise) back to major units (rupees).
 */
export function fromPaise(paise: number): number {
  if (!Number.isFinite(paise)) return 0;
  return Math.round(paise) / 100;
}

/**
 * Parse a user-entered currency string (e.g. "1,250.50" or "₹100") into integer paise.
 * Returns null if the string is invalid or negative.
 */
export function parseCurrencyInputToPaise(input: string): number | null {
  const cleaned = input.replace(/[,\s₹$€£]/g, '').trim();
  if (!cleaned) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return null;
  const paise = Math.round(num * 100);
  if (!Number.isSafeInteger(paise)) return null;
  return paise;
}

export function getCurrencyMeta(code: CurrencyCode = 'INR') {
  return CURRENCY_OPTIONS.find((c) => c.code === code) ?? CURRENCY_OPTIONS[0]!;
}

/**
 * Format integer minor units (paise) into a localized currency display string.
 * Hides trailing ".00" by default for compact readability.
 */
export function formatCurrency(
  paise: number,
  currency: CurrencyCode = 'INR',
  options?: { showDecimals?: boolean; compact?: boolean }
): string {
  const meta = getCurrencyMeta(currency);
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  const major = safePaise / 100;
  const hasFraction = safePaise % 100 !== 0;

  if (options?.compact) {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: meta.code,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(major);
  }

  const showDecimals = options?.showDecimals ?? hasFraction;

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(major);
}

/**
 * Format integer paise to plain decimal string suitable for form inputs.
 */
export function paiseToInputValue(paise: number): string {
  if (!Number.isFinite(paise) || paise <= 0) return '';
  const major = Math.round(paise) / 100;
  return major % 1 === 0 ? String(major) : major.toFixed(2);
}
