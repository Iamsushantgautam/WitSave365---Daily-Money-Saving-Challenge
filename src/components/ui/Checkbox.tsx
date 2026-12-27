import { forwardRef, useId, type InputHTMLAttributes } from 'react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, id, className = '', ...rest },
  ref
) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <label
      htmlFor={checkboxId}
      className={`inline-flex items-center gap-2 text-[13px] text-[var(--color-text-secondary)] cursor-pointer select-none min-h-[28px] ${className}`}
    >
      <input
        ref={ref}
        id={checkboxId}
        type="checkbox"
        className="h-4 w-4 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] accent-[var(--color-primary)] cursor-pointer"
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
});
