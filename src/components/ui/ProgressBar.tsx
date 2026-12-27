export interface ProgressBarProps {
  value: number; // 0 to 100
  label?: string;
  height?: 'sm' | 'md';
  tone?: 'primary' | 'success' | 'warning' | 'danger';
}

const toneColors: Record<'primary' | 'success' | 'warning' | 'danger', string> = {
  primary: 'bg-[var(--color-primary)]',
  success: 'bg-[var(--color-success)]',
  warning: 'bg-[var(--color-warning)]',
  danger: 'bg-[var(--color-danger)]',
};

export function ProgressBar({
  value,
  label = 'Progress',
  height = 'md',
  tone = 'primary',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)] ${
        height === 'sm' ? 'h-1.5' : 'h-2.5'
      }`}
    >
      <div
        className={`h-full transition-all duration-[var(--transition-normal)] ${toneColors[tone]}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
