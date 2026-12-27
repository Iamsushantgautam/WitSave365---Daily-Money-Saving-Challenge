import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { MoreVertical, type LucideIcon } from 'lucide-react';

export interface DropdownMenuItem {
  key: string;
  label: string;
  icon?: LucideIcon;
  danger?: boolean;
  onSelect: () => void;
}

export interface DropdownProps {
  items: DropdownMenuItem[];
  ariaLabel?: string;
}

interface MenuCoords {
  top: number;
  left: number;
  openUpward: boolean;
}

const MENU_WIDTH = 188;

/**
 * Reusable 3-dot action menu consuming the shared global `.ui-select-menu` CSS tokens.
 * Uses `position: fixed` so it is never clipped inside horizontally scrollable tables.
 */
export function Dropdown({ items, ariaLabel = 'More actions' }: DropdownProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = items.length * 40 + 12;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const left = Math.max(8, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8));

    setCoords({
      left,
      top: openUpward ? rect.top - 4 : rect.bottom + 4,
      openUpward,
    });
  }, [items.length]);

  const toggleMenu = () => {
    if (open) {
      setOpen(false);
    } else {
      updatePosition();
      setOpen(true);
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => setOpen(false);

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div className="inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={ariaLabel}
        onClick={toggleMenu}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] transition-colors cursor-pointer ${
          open ? 'bg-[var(--color-surface-hover)] text-[var(--color-text)]' : ''
        }`}
      >
        <MoreVertical className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>

      {open && coords && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={ariaLabel}
          className="ui-select-menu"
          style={{
            width: `${MENU_WIDTH}px`,
            left: `${coords.left}px`,
            top: `${coords.top}px`,
            transform: coords.openUpward ? 'translateY(-100%)' : undefined,
          }}
        >
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className={`ui-select-option w-full text-left border-0 bg-transparent ${
                  item.danger ? '!text-[var(--color-danger)] hover:!bg-[var(--color-danger-light)]' : ''
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
