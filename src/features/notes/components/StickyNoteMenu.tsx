import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Files, MoreHorizontal, Trash2 } from 'lucide-react';
import { NOTE_COLOR_OPTIONS, type NoteColor } from '@/features/notes/types';

export interface StickyNoteMenuProps {
  color: NoteColor;
  onSelectColor: (color: NoteColor) => void;
  onCopy: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
}

export function StickyNoteMenu({
  color,
  onSelectColor,
  onCopy,
  onDuplicate,
  onDelete,
}: StickyNoteMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 12,
    width: 245,
  });

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const width = Math.min(252, Math.max(210, vw - margin * 2));
    const estimatedHeight = menuRef.current?.offsetHeight || (onDuplicate && onDelete ? 176 : 132);

    // Prefer right-aligned with trigger, clamped inside viewport edges
    let left = rect.right - width;
    if (left < margin) left = margin;
    if (left + width > vw - margin) left = vw - width - margin;

    // Prefer below trigger, flip above if insufficient room
    let top = rect.bottom + 6;
    if (top + estimatedHeight > vh - margin && rect.top - estimatedHeight - 6 >= margin) {
      top = rect.top - estimatedHeight - 6;
    }

    setPosition({ top, left, width });
  }, [onDuplicate, onDelete]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, updatePosition]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Note options"
        title="More options"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[var(--color-text-secondary)] cursor-pointer"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              top: `${position.top}px`,
              left: `${position.left}px`,
              width: `${position.width}px`,
            }}
            className="fixed z-50 overflow-hidden rounded-[8px] border border-[var(--color-border-strong)] bg-[var(--color-background)] text-[var(--color-text)]"
          >
            {/* Edge-to-edge 7-color swatch bar */}
            <div
              className="grid grid-cols-7 h-10 border-b border-[var(--color-border)]"
              role="group"
              aria-label="Note color"
            >
              {NOTE_COLOR_OPTIONS.map((opt) => {
                const selected = color === opt.id;
                const checkColor =
                  opt.id === 'charcoal' ? 'text-white' : 'text-[#1f2937]';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    aria-label={`${opt.label} color`}
                    title={opt.label}
                    onClick={() => {
                      onSelectColor(opt.id);
                      setOpen(false);
                    }}
                    style={{ backgroundColor: opt.swatchHex }}
                    className="flex h-full w-full items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-primary)]"
                  >
                    {selected && (
                      <Check
                        className={`h-4 w-4 ${checkColor}`}
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Menu Actions */}
            <div className="py-1 text-[14px]">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onCopy();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
              >
                <Copy className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                <span>Copy Note</span>
              </button>

              {onDuplicate && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onDuplicate();
                  }}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
                >
                  <Files className="h-4 w-4 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
                  <span>Duplicate</span>
                </button>
              )}

              {onDelete && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onDelete();
                  }}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[var(--color-danger)] hover:bg-[var(--color-danger-light)] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
