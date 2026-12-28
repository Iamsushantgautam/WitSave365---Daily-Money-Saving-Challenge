import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  Check,
  CheckSquare,
  Italic,
  List,
  Mic,
  MicOff,
  Pilcrow,
  Pin,
  Strikethrough,
  Underline,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StickyNoteMenu } from '@/features/notes/components/StickyNoteMenu';
import { useSpeechToText } from '@/features/notes/hooks/useSpeechToText';
import {
  MAX_BLOCK_TEXT_LENGTH,
  MAX_NOTE_BLOCKS,
  MAX_NOTE_TITLE_LENGTH,
  type NoteAlign,
  type NoteBlock,
  type NoteBlockType,
  type StickyNote,
} from '@/features/notes/types';
import {
  createNoteBlock,
  getAlignClass,
  getBlockFormatClass,
  getChecklistStats,
  getNoteColorClass,
} from '@/features/notes/utils/noteHelpers';

export interface StickyNoteInlineEditorProps {
  initialNote: StickyNote;
  isNew: boolean;
  onClose: () => void;
  onSave: (note: StickyNote) => void;
  onCopy: (note: StickyNote) => void;
  onDelete?: (note: StickyNote) => void;
}

const ALIGN_OPTIONS: { value: NoteAlign; label: string; icon: typeof AlignLeft }[] = [
  { value: 'left', label: 'Align left', icon: AlignLeft },
  { value: 'center', label: 'Align center', icon: AlignCenter },
  { value: 'right', label: 'Align right', icon: AlignRight },
];

type InlineFormatKey = 'bold' | 'italic' | 'underline' | 'strikethrough';

function autoResizeTextarea(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

export function StickyNoteInlineEditor({
  initialNote,
  isNew,
  onClose,
  onSave,
  onCopy,
  onDelete,
}: StickyNoteInlineEditorProps) {
  const [draft, setDraft] = useState<StickyNote>(() => ({
    ...initialNote,
    blocks:
      initialNote.blocks.length > 0
        ? initialNote.blocks.map((b) => ({ ...b }))
        : [createNoteBlock('paragraph')],
  }));
  const [activeBlockId, setActiveBlockId] = useState<string>(
    initialNote.blocks[0]?.id ?? ''
  );
  const [focusBlockId, setFocusBlockId] = useState<string | null>(
    initialNote.blocks[0]?.id ?? null
  );
  const blockRefs = useRef<Record<string, HTMLTextAreaElement | HTMLInputElement | null>>({});

  useEffect(() => {
    const nextBlocks =
      initialNote.blocks.length > 0
        ? initialNote.blocks.map((b) => ({ ...b }))
        : [createNoteBlock('paragraph')];
    setDraft({ ...initialNote, blocks: nextBlocks });
    const firstId = nextBlocks[0]?.id ?? '';
    setActiveBlockId(firstId);
    setFocusBlockId(firstId || null);
  }, [initialNote]);

  useEffect(() => {
    if (!focusBlockId) return;
    const el = blockRefs.current[focusBlockId];
    if (el) {
      el.focus();
      setFocusBlockId(null);
    }
  }, [focusBlockId, draft.blocks.length]);

  useEffect(() => {
    for (const block of draft.blocks) {
      if (block.type === 'paragraph') {
        const el = blockRefs.current[block.id];
        if (el instanceof HTMLTextAreaElement) {
          autoResizeTextarea(el);
        }
      }
    }
  }, [draft.blocks]);

  const alignClass = getAlignClass(draft.align);
  const activeBlock =
    draft.blocks.find((b) => b.id === activeBlockId) ?? draft.blocks[0];
  const activeBlockIdRef = useRef(activeBlock?.id ?? '');

  useEffect(() => {
    activeBlockIdRef.current = activeBlock?.id ?? '';
  }, [activeBlock?.id]);

  const handleFinalTranscript = useCallback((spokenText: string) => {
    setDraft((prev) => {
      const targetId = activeBlockIdRef.current || prev.blocks[0]?.id;
      if (!targetId) return prev;
      return {
        ...prev,
        blocks: prev.blocks.map((b) => {
          if (b.id !== targetId) return b;
          const needsSpace = b.text.length > 0 && !/\s$/.test(b.text);
          const nextText = `${b.text}${needsSpace ? ' ' : ''}${spokenText}`.slice(
            0,
            MAX_BLOCK_TEXT_LENGTH
          );
          return { ...b, text: nextText };
        }),
      };
    });
  }, []);

  const speech = useSpeechToText({ onFinalTranscript: handleFinalTranscript });

  const handleClose = () => {
    speech.stop();
    onClose();
  };

  const handleSave = () => {
    speech.stop();
    onSave(draft);
  };

  const checklistStats = getChecklistStats(draft);
  const wordCount = draft.blocks
    .map((b) => b.text.trim())
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

  const notepadColorClass =
    draft.color === 'default'
      ? ''
      : `${getNoteColorClass(draft.color)} rounded-[8px] border`;

  const updateBlock = (id: string, patch: Partial<NoteBlock>) => {
    setDraft((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const toggleFormat = (key: InlineFormatKey) => {
    const targetId = activeBlock?.id;
    if (!targetId) return;
    setDraft((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === targetId ? { ...b, [key]: !b[key] } : b
      ),
    }));
    setFocusBlockId(targetId);
  };

  const insertBlockAfter = (afterId: string | null, type: NoteBlockType) => {
    if (draft.blocks.length >= MAX_NOTE_BLOCKS) return;
    const next = createNoteBlock(type);
    setDraft((prev) => {
      if (!afterId) return { ...prev, blocks: [...prev.blocks, next] };
      const idx = prev.blocks.findIndex((b) => b.id === afterId);
      if (idx < 0) return { ...prev, blocks: [...prev.blocks, next] };
      const copy = [...prev.blocks];
      copy.splice(idx + 1, 0, next);
      return { ...prev, blocks: copy };
    });
    setActiveBlockId(next.id);
    setFocusBlockId(next.id);
  };

  // Smooth toolbar action: switch active line if empty, otherwise add a new line right below
  const handleToolbarBlockType = (type: NoteBlockType) => {
    const current = activeBlock;
    if (current && current.text.trim().length === 0) {
      const nextType: NoteBlockType = current.type === type ? 'paragraph' : type;
      setDraft((prev) => ({
        ...prev,
        blocks: prev.blocks.map((b) =>
          b.id === current.id
            ? {
                ...b,
                type: nextType,
                ...(nextType === 'checkbox' ? { checked: Boolean(b.checked) } : {}),
              }
            : b
        ),
      }));
      setFocusBlockId(current.id);
      return;
    }
    insertBlockAfter(current?.id ?? null, type);
  };

  const removeBlock = (id: string) => {
    setDraft((prev) => {
      if (prev.blocks.length <= 1) {
        const replacement = createNoteBlock('paragraph');
        setActiveBlockId(replacement.id);
        setFocusBlockId(replacement.id);
        return { ...prev, blocks: [replacement] };
      }
      const idx = prev.blocks.findIndex((b) => b.id === id);
      const nextBlocks = prev.blocks.filter((b) => b.id !== id);
      const prevFocus = nextBlocks[Math.max(0, idx - 1)]?.id ?? '';
      setActiveBlockId(prevFocus);
      setFocusBlockId(prevFocus || null);
      return { ...prev, blocks: nextBlocks };
    });
  };

  const handleListKeyDown = (e: KeyboardEvent<HTMLInputElement>, block: NoteBlock) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Empty list/checkbox line on Enter drops cleanly back to a plain paragraph
      if (block.text.trim().length === 0) {
        setDraft((prev) => ({
          ...prev,
          blocks: prev.blocks.map((b) =>
            b.id === block.id ? { ...b, type: 'paragraph', checked: undefined } : b
          ),
        }));
        setFocusBlockId(block.id);
        return;
      }
      insertBlockAfter(block.id, block.type);
      return;
    }
    if (e.key === 'Backspace' && block.text.length === 0) {
      e.preventDefault();
      if (draft.blocks.length > 1) {
        removeBlock(block.id);
      } else {
        setDraft((prev) => ({
          ...prev,
          blocks: prev.blocks.map((b) =>
            b.id === block.id ? { ...b, type: 'paragraph', checked: undefined } : b
          ),
        }));
      }
    }
  };

  const handleParagraphKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>, block: NoteBlock) => {
    if (e.key === 'Backspace' && block.text.length === 0 && draft.blocks.length > 1) {
      e.preventDefault();
      removeBlock(block.id);
    }
  };

  const formatBtnClass = (active?: boolean) =>
    `inline-flex h-8 w-8 items-center justify-center rounded-[6px] cursor-pointer ${
      active
        ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
        : 'text-[var(--color-text-secondary)]'
    }`;

  return (
    <div className="mx-auto w-full max-w-[860px] flex flex-col h-[calc(100dvh-var(--header-height)-var(--mobile-nav-height)-env(safe-area-inset-bottom,0px)-52px)] md:h-[calc(100dvh-var(--header-height)-var(--page-padding)-var(--page-padding)-24px)] min-h-[360px]">
      {/* Fixed Top Toolbar */}
      <header className="shrink-0 flex flex-nowrap items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)] bg-[var(--color-background)] z-20">
        <button
          type="button"
          onClick={handleClose}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] px-2 -ml-2 text-[14px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">Back</span>
          <span className="hidden sm:inline">Back to Notes</span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setDraft((prev) => ({ ...prev, pinned: !prev.pinned }))}
            aria-label={draft.pinned ? 'Unpin note' : 'Pin note'}
            aria-pressed={draft.pinned}
            title={draft.pinned ? 'Unpin note' : 'Pin note'}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] cursor-pointer ${
              draft.pinned
                ? 'text-[var(--color-primary)] bg-[var(--color-primary-light)]'
                : 'text-[var(--color-text-secondary)]'
            }`}
          >
            <Pin
              className="h-4 w-4"
              fill={draft.pinned ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>

          <StickyNoteMenu
            color={draft.color}
            onSelectColor={(color) => setDraft((prev) => ({ ...prev, color }))}
            onCopy={() => onCopy(draft)}
            onDelete={
              !isNew && onDelete
                ? () => {
                    speech.stop();
                    onClose();
                    onDelete(draft);
                  }
                : undefined
            }
          />

          <Button size="sm" onClick={handleSave} className="h-9 px-3 shrink-0">
            <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            <span className="sm:hidden">Save</span>
            <span className="hidden sm:inline">{isNew ? 'Save note' : 'Save'}</span>
          </Button>
        </div>
      </header>

      {/* Main Notepad Shell: Fixed Title + Scrollable Clean Body + Fixed Bottom Toolbar */}
      <div
        className={`flex-1 min-h-0 flex flex-col mt-4 ${
          draft.color === 'default'
            ? ''
            : `${notepadColorClass} px-4 pt-4 pb-2 sm:px-6 sm:pt-5 sm:pb-3`
        }`}
      >
        {/* Fixed Title */}
        <input
          type="text"
          value={draft.title}
          maxLength={MAX_NOTE_TITLE_LENGTH}
          onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="Untitled note"
          aria-label="Note title"
          className={`shrink-0 w-full bg-transparent text-[24px] sm:text-[28px] font-bold leading-tight text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none pb-3 border-b border-black/5 dark:border-white/5 ${alignClass}`}
        />

        {/* Scrollable Blog-Style Writing Area (zero side clutter) */}
        <div
          className="note-scrollbar flex-1 min-h-0 overflow-y-auto overscroll-contain py-3 pr-2 space-y-1 cursor-text"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              const last = draft.blocks[draft.blocks.length - 1];
              if (last) {
                setActiveBlockId(last.id);
                blockRefs.current[last.id]?.focus();
              }
            }
          }}
        >
          {draft.blocks.map((block) => {
            const formatClass = getBlockFormatClass(block);

            if (block.type === 'paragraph') {
              return (
                <textarea
                  key={block.id}
                  ref={(el) => {
                    blockRefs.current[block.id] = el;
                  }}
                  value={block.text}
                  maxLength={MAX_BLOCK_TEXT_LENGTH}
                  rows={1}
                  onFocus={() => setActiveBlockId(block.id)}
                  onKeyDown={(e) => handleParagraphKeyDown(e, block)}
                  onChange={(e) => {
                    updateBlock(block.id, { text: e.target.value });
                    autoResizeTextarea(e.currentTarget);
                  }}
                  placeholder={draft.blocks.length === 1 ? 'Start writing your note...' : 'Continue writing...'}
                  aria-label="Paragraph text"
                  className={`block w-full resize-none overflow-hidden bg-transparent py-1 text-[15px] sm:text-[16px] leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none ${alignClass} ${formatClass}`}
                />
              );
            }

            if (block.type === 'bullet') {
              return (
                <div
                  key={block.id}
                  className={`flex items-baseline gap-2.5 py-0.5 ${
                    draft.align === 'center'
                      ? 'justify-center'
                      : draft.align === 'right'
                        ? 'justify-end'
                        : 'justify-start'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="select-none text-[16px] leading-none text-[var(--color-text-secondary)]"
                  >
                    •
                  </span>
                  <input
                    ref={(el) => {
                      blockRefs.current[block.id] = el;
                    }}
                    type="text"
                    value={block.text}
                    maxLength={MAX_BLOCK_TEXT_LENGTH}
                    onFocus={() => setActiveBlockId(block.id)}
                    onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                    onKeyDown={(e) => handleListKeyDown(e, block)}
                    placeholder="List item..."
                    aria-label="List item"
                    className={`flex-1 min-w-0 bg-transparent py-0.5 text-[15px] sm:text-[16px] leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none ${alignClass} ${formatClass}`}
                  />
                </div>
              );
            }

            return (
              <div
                key={block.id}
                className={`flex items-center gap-2.5 py-0.5 ${
                  draft.align === 'center'
                    ? 'justify-center'
                    : draft.align === 'right'
                      ? 'justify-end'
                      : 'justify-start'
                }`}
              >
                <input
                  type="checkbox"
                  checked={Boolean(block.checked)}
                  onChange={() => updateBlock(block.id, { checked: !block.checked })}
                  aria-label="Toggle checklist item"
                  className="h-4 w-4 shrink-0 accent-[var(--color-primary)] cursor-pointer"
                />
                <input
                  ref={(el) => {
                    blockRefs.current[block.id] = el;
                  }}
                  type="text"
                  value={block.text}
                  maxLength={MAX_BLOCK_TEXT_LENGTH}
                  onFocus={() => setActiveBlockId(block.id)}
                  onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                  onKeyDown={(e) => handleListKeyDown(e, block)}
                  placeholder="Checklist item..."
                  aria-label="Checklist item"
                  className={`flex-1 min-w-0 bg-transparent py-0.5 text-[15px] sm:text-[16px] leading-relaxed placeholder:text-[var(--color-text-muted)] focus:outline-none ${alignClass} ${formatClass} ${
                    block.checked ? 'text-[var(--color-text-muted)]' : 'text-[var(--color-text)]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Live Voice Dictation Indicator */}
        {speech.isListening && (
          <div
            role="status"
            aria-live="polite"
            className="shrink-0 mb-2 flex items-center justify-between gap-2 rounded-[8px] border border-[var(--color-danger)]/40 bg-[var(--color-danger-light)] px-3 py-2 text-[13px] text-[var(--color-text)]"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-danger)] animate-pulse motion-reduce:animate-none"
              />
              <span className="truncate">
                {speech.interimText ? speech.interimText : 'Listening... speak now'}
              </span>
            </span>
            <button
              type="button"
              onClick={speech.stop}
              className="shrink-0 text-[12px] font-semibold text-[var(--color-danger)] cursor-pointer"
            >
              Stop
            </button>
          </div>
        )}

        {/* Fixed Bottom Formatting Toolbar */}
        <div className="shrink-0 pt-3 pb-1 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-0.5" role="toolbar" aria-label="Text formatting">
            <button
              type="button"
              onClick={() => toggleFormat('bold')}
              aria-label="Bold"
              aria-pressed={Boolean(activeBlock?.bold)}
              title="Bold"
              className={formatBtnClass(activeBlock?.bold)}
            >
              <Bold className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => toggleFormat('italic')}
              aria-label="Italic"
              aria-pressed={Boolean(activeBlock?.italic)}
              title="Italic"
              className={formatBtnClass(activeBlock?.italic)}
            >
              <Italic className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => toggleFormat('underline')}
              aria-label="Underline"
              aria-pressed={Boolean(activeBlock?.underline)}
              title="Underline"
              className={formatBtnClass(activeBlock?.underline)}
            >
              <Underline className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => toggleFormat('strikethrough')}
              aria-label="Strikethrough"
              aria-pressed={Boolean(activeBlock?.strikethrough)}
              title="Strikethrough"
              className={formatBtnClass(activeBlock?.strikethrough)}
            >
              <Strikethrough className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="mx-1.5 h-5 w-px bg-[var(--color-border)]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => handleToolbarBlockType('bullet')}
              aria-label="Bullet list"
              aria-pressed={activeBlock?.type === 'bullet'}
              title="Bullet list"
              className={formatBtnClass(activeBlock?.type === 'bullet')}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleToolbarBlockType('checkbox')}
              aria-label="Checklist"
              aria-pressed={activeBlock?.type === 'checkbox'}
              title="Checklist"
              className={formatBtnClass(activeBlock?.type === 'checkbox')}
            >
              <CheckSquare className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleToolbarBlockType('paragraph')}
              aria-label="Paragraph"
              aria-pressed={activeBlock?.type === 'paragraph'}
              title="Paragraph"
              className={formatBtnClass(activeBlock?.type === 'paragraph')}
            >
              <Pilcrow className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="mx-1.5 h-5 w-px bg-[var(--color-border)]" aria-hidden="true" />

            {ALIGN_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, align: opt.value }))}
                  aria-label={opt.label}
                  aria-pressed={draft.align === opt.value}
                  title={opt.label}
                  className={formatBtnClass(draft.align === opt.value)}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              );
            })}

            <span className="mx-1.5 h-5 w-px bg-[var(--color-border)]" aria-hidden="true" />

            <button
              type="button"
              onClick={speech.toggle}
              aria-label={speech.isListening ? 'Stop voice typing' : 'Start voice typing'}
              aria-pressed={speech.isListening}
              title={speech.isListening ? 'Stop dictation' : 'Voice typing (Mic)'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-[6px] cursor-pointer ${
                speech.isListening
                  ? 'bg-[var(--color-danger-light)] text-[var(--color-danger)]'
                  : 'text-[var(--color-text-secondary)]'
              }`}
            >
              {speech.isListening ? (
                <MicOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-3 text-[12px] text-[var(--color-text-muted)] tabular-nums">
            {checklistStats.total > 0 && (
              <span>
                {checklistStats.done}/{checklistStats.total} done
              </span>
            )}
            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
