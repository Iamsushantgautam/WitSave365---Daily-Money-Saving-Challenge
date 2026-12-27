import type { CurrencyCode } from '@/types';
import { formatCurrency } from '@/utils/currency';

export interface CurrencyDisplayProps {
  paise: number;
  currency?: CurrencyCode;
  showDecimals?: boolean;
  compact?: boolean;
  className?: string;
}

export function CurrencyDisplay({
  paise,
  currency = 'INR',
  showDecimals,
  compact,
  className = '',
}: CurrencyDisplayProps) {
  return (
    <span className={`tabular-nums ${className}`}>
      {formatCurrency(paise, currency, { showDecimals, compact })}
    </span>
  );
}
