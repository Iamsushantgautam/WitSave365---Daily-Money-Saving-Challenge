import { APP_CONFIG } from '@/config/app';

export interface BrandMarkProps {
  showTagline?: boolean;
  compact?: boolean;
  inverted?: boolean;
}

export function BrandMark({
  showTagline = false,
  compact = false,
  inverted = false,
}: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 min-w-0 max-w-full">
      <img
        src="/logo.svg"
        alt=""
        width={32}
        height={32}
        className={`h-8 w-8 shrink-0 object-contain transition-[filter] ${
          inverted ? 'drop-shadow-[0_0_2px_rgba(255,255,255,0.85)]' : ''
        }`}
        aria-hidden="true"
      />
      {!compact && (
        <span className="flex flex-col leading-tight min-w-0">
          <span
            className={`text-[18px] font-bold tracking-tight truncate transition-colors ${
              inverted ? 'text-white' : 'text-[var(--color-text)]'
            }`}
          >
            {APP_CONFIG.name}
          </span>
          {showTagline && (
            <span
              className={`text-[12px] truncate transition-colors ${
                inverted ? 'text-white/85' : 'text-[var(--color-text-muted)]'
              }`}
            >
              {APP_CONFIG.brandAttribution}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
