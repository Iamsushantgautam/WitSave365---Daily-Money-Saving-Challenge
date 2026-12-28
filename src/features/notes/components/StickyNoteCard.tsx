import { Check, Pencil, Pin } from 'lucide-react';
import { StickyNoteMenu } from '@/features/notes/components/StickyNoteMenu';
import type { NoteColor, StickyNote } from '@/features/notes/types';
import {
  formatNoteTimestamp,
  getAlignClass,
  getBlockFormatClass,
  getChecklistStats,
  getNoteColorClass,
} from '@/features/notes/utils/noteHelpers';

export interface StickyNoteCardProps {
  note: StickyNote;
  isEditing?: boolean;
  onEdit: (note: StickyNote) => void;
  onTogglePin: (note: StickyNote) => void;
  onChangeColor: (note: StickyNote, color: NoteColor) => void;
  onCopy: (note: StickyNote) => void;
  onToggleCheckbox: (note: StickyNote, blockId: string) => void;
  onDuplicate: (note: StickyNote) => void;
  onDelete: (note: StickyNote) => void;
}

export function StickyNoteCard({
  note,
  isEditing = false,
  onEdit,
  onTogglePin,
  onChangeColor,
  onCopy,
  onToggleCheckbox,
  onDuplicate,
  onDelete,
}: StickyNoteCardProps) {
  const alignClass = getAlignClass(note.align);
  const colorClass = getNoteColorClass(note.color);
  const checklistStats = getChecklistStats(note);
  const visibleBlocks = note.blocks.filter((b) => b.text.trim().length > 0);
  const timestamp = formatNoteTimestamp(note.updatedAt);

  return (
    <article
      className={`sticky-note-card w-full min-w-0 h-[236px] flex flex-col rounded-[8px] border p-4 overflow-hidden ${colorClass} ${
        isEditing ? 'ring-2 ring-[var(--color-primary)] ring-offset-2 ring-offset-[var(--color-background)]' : ''
      }`}
    >
      {/* Card Header */}
      <div className="shrink-0 flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onEdit(note)}
          className={`flex-1 min-w-0 cursor-pointer focus-visible:outline-none ${alignClass}`}
          aria-label={`Edit note ${note.title || 'Untitled note'}`}
        >
          {note.title ? (
            <h3 className="text-[16px] font-semibold leading-snug text-[var(--color-text)] break-words line-clamp-2">
              {note.title}
            </h3>
          ) : (
            <span className="sr-only">Untitled note</span>
          )}
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onTogglePin(note)}
            aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
            title={note.pinned ? 'Unpin note' : 'Pin note'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-[8px] cursor-pointer ${
              note.pinned
                ? 'text-[var(--color-primary)] bg-[var(--color-primary-light)]/70'
                : 'text-[var(--color-text-secondary)]'
            }`}
          >
            <Pin className="h-3.5 w-3.5" fill={note.pinned ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>

          <StickyNoteMenu
            color={note.color}
            onSelectColor={(color) => onChangeColor(note, color)}
            onCopy={() => onCopy(note)}
            onDuplicate={() => onDuplicate(note)}
            onDelete={() => onDelete(note)}
          />
        </div>
      </div>

      {/* Card Body (clipped cleanly inside fixed card height) */}
      <div className={`mt-2 flex-1 min-h-0 overflow-hidden space-y-1.5 text-[14px] leading-relaxed ${alignClass}`}>
        {visibleBlocks.map((block) => {
          const formatClass = getBlockFormatClass(block);

          if (block.type === 'paragraph') {
            return (
              <p
                key={block.id}
                onClick={() => onEdit(note)}
                className={`whitespace-pre-line break-words text-[var(--color-text-secondary)] cursor-pointer ${formatClass}`}
              >
                {block.text}
              </p>
            );
          }

          if (block.type === 'bullet') {
            return (
              <div
                key={block.id}
                onClick={() => onEdit(note)}
                className={`flex items-start gap-2 text-[var(--color-text-secondary)] cursor-pointer ${
                  note.align === 'center'
                    ? 'justify-center'
                    : note.align === 'right'
                      ? 'justify-end'
                      : 'justify-start'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-text-muted)]"
                />
                <span className={`break-words min-w-0 ${formatClass}`}>{block.text}</span>
              </div>
            );
          }

          const checked = Boolean(block.checked);
          return (
            <label
              key={block.id}
              className={`flex items-start gap-2 cursor-pointer select-none ${
                note.align === 'center'
                  ? 'justify-center'
                  : note.align === 'right'
                    ? 'justify-end'
                    : 'justify-start'
              }`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                aria-label={block.text}
                onClick={() => onToggleCheckbox(note, block.id)}
                className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border cursor-pointer ${
                  checked
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-[var(--color-border-strong)] bg-[var(--color-background)]/80'
                }`}
              >
                {checked && <Check className="h-3 w-3" strokeWidth={2.8} aria-hidden="true" />}
              </button>
              <span
                className={`break-words min-w-0 ${formatClass} ${
                  checked ? 'text-[var(--color-text-muted)]' : 'text-[var(--color-text)]'
                }`}
              >
                {block.text}
              </span>
            </label>
          );
        })}

        {visibleBlocks.length === 0 && (
          <button
            type="button"
            onClick={() => onEdit(note)}
            className="text-[13px] italic text-[var(--color-text-muted)] cursor-pointer"
          >
            Empty note — click to edit
          </button>
        )}
      </div>

      {/* Card Footer */}
      <div className="shrink-0 mt-3 pt-2.5 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 text-[12px] text-[var(--color-text-muted)]">
          {checklistStats.total > 0 && (
            <span className="inline-flex items-center rounded-[6px] bg-black/5 dark:bg-white/10 px-1.5 py-0.5 font-medium tabular-nums">
              {checklistStats.done}/{checklistStats.total}
            </span>
          )}
          {timestamp && <span className="truncate">{timestamp}</span>}
        </div>

        <button
          type="button"
          onClick={() => onEdit(note)}
          aria-label="Edit note"
          title="Edit"
          className="inline-flex h-7 items-center gap-1 rounded-[6px] px-2 text-[12px] font-medium text-[var(--color-text-secondary)] cursor-pointer"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit</span>
        </button>
      </div>
    </article>
  );
}
