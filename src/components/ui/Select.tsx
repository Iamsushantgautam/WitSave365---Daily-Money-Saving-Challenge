import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type SelectHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
}

/**
 * Shared accessible custom dropdown using global `.ui-select-*` CSS tokens.
 * Preserves drop-in `onChange(e)` compatibility (`e.target.value`) across the app.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    label,
    error,
    hint,
    id,
    options,
    className = '',
    value,
    defaultValue,
    onChange,
    disabled,
    name,
    required,
    'aria-label': ariaLabel,
  },
  _ref
) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const listboxId = `${controlId}-listbox`;
  const descId = error ? `${controlId}-error` : hint ? `${controlId}-hint` : undefined;

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(
    String(defaultValue ?? options[0]?.value ?? '')
  );
  const currentValue = isControlled ? String(value) : internalValue;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const idx = options.findIndex((o) => o.value === currentValue);
    return idx >= 0 ? idx : 0;
  });
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);

  const selectedOption = options.find((o) => o.value === currentValue) ?? options[0];

  const updateMenuPosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const estimatedMenuHeight = Math.min(260, options.length * 40 + 8);
    const openUpward = spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight;

    setMenuPos({
      left: rect.left,
      width: rect.width,
      top: openUpward ? rect.top - 4 : rect.bottom + 4,
      openUpward,
    });
  }, [options.length]);

  const openMenu = useCallback(() => {
    if (disabled || options.length === 0) return;
    const idx = options.findIndex((o) => o.value === currentValue);
    setActiveIndex(idx >= 0 ? idx : 0);
    updateMenuPosition();
    setOpen(true);
  }, [disabled, options, currentValue, updateMenuPosition]);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  const commitSelection = useCallback(
    (nextValue: string) => {
      if (!isControlled) setInternalValue(nextValue);
      if (onChange) {
        const syntheticEvent = {
          target: { value: nextValue, name: name ?? '' },
          currentTarget: { value: nextValue, name: name ?? '' },
        } as unknown as ChangeEvent<HTMLSelectElement>;
        onChange(syntheticEvent);
      }
      closeMenu(true);
    },
    [isControlled, onChange, name, closeMenu]
  );

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (wrapRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      closeMenu(false);
    };

    const handleReposition = () => updateMenuPosition();

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, closeMenu, updateMenuPosition]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        closeMenu(true);
        break;
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((i) => Math.min(options.length - 1, i + 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case 'Enter':
      case ' ': {
        e.preventDefault();
        const opt = options[activeIndex];
        if (opt) commitSelection(opt.value);
        break;
      }
      case 'Tab':
        closeMenu(false);
        break;
    }
  };

  return (
    <div ref={wrapRef} className="ui-select-wrap">
      {label && (
        <label htmlFor={controlId} className="ui-select-label">
          {label}
        </label>
      )}

      {/* Hidden input preserves form semantics if name/required are provided */}
      {name && (
        <input type="hidden" name={name} value={currentValue} required={required} readOnly />
      )}

      <button
        ref={triggerRef}
        id={controlId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-invalid={Boolean(error)}
        aria-describedby={descId}
        data-open={open ? 'true' : undefined}
        data-invalid={error ? 'true' : undefined}
        disabled={disabled}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`ui-select-trigger ${className}`}
      >
        <span className="ui-select-value">{selectedOption?.label ?? 'Select...'}</span>
        <ChevronDown className="ui-select-chevron" aria-hidden="true" />
      </button>

      {open &&
        menuPos &&
        createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel ?? label ?? 'Options'}
            className="ui-select-menu"
            style={{
              left: `${menuPos.left}px`,
              width: `${menuPos.width}px`,
              top: `${menuPos.top}px`,
              transform: menuPos.openUpward ? 'translateY(-100%)' : undefined,
            }}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === currentValue;
              const isActive = idx === activeIndex;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  data-active={isActive ? 'true' : undefined}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitSelection(opt.value);
                  }}
                  className="ui-select-option"
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>,
          triggerRef.current?.closest('dialog') ?? document.body
        )}

      {error && (
        <p id={`${controlId}-error`} className="ui-select-error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${controlId}-hint`} className="ui-select-hint">
          {hint}
        </p>
      )}
    </div>
  );
});
