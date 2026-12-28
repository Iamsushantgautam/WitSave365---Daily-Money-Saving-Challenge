import {
  MAX_BLOCK_TEXT_LENGTH,
  MAX_NOTE_BLOCKS,
  MAX_NOTE_TITLE_LENGTH,
  NOTE_COLOR_OPTIONS,
  type NoteAlign,
  type NoteBlock,
  type NoteBlockType,
  type NoteColor,
  type StickyNote,
} from '@/features/notes/types';

export function createId(prefix = 'note'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createNoteBlock(
  type: NoteBlockType = 'paragraph',
  text = '',
  checked = false
): NoteBlock {
  return {
    id: createId('blk'),
    type,
    text,
    ...(type === 'checkbox' ? { checked } : {}),
  };
}

export function createEmptyNote(
  initialType: NoteBlockType = 'paragraph',
  initialColor: NoteColor = 'default'
): StickyNote {
  const now = new Date().toISOString();
  return {
    id: createId('note'),
    title: '',
    blocks: [createNoteBlock(initialType)],
    align: 'left',
    color: initialColor,
    pinned: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function normalizeColor(raw: unknown): NoteColor {
  if (
    raw === 'default' ||
    raw === 'blue' ||
    raw === 'amber' ||
    raw === 'green' ||
    raw === 'rose' ||
    raw === 'violet' ||
    raw === 'charcoal'
  ) {
    return raw;
  }
  return 'default';
}

export function normalizeAlign(raw: unknown): NoteAlign {
  if (raw === 'left' || raw === 'center' || raw === 'right') {
    return raw;
  }
  return 'left';
}

export function normalizeBlockType(raw: unknown): NoteBlockType {
  if (raw === 'paragraph' || raw === 'bullet' || raw === 'checkbox') {
    return raw;
  }
  return 'paragraph';
}

export function normalizeBlocks(raw: unknown): NoteBlock[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_NOTE_BLOCKS).map((item) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const type = normalizeBlockType(obj.type);
    const text = typeof obj.text === 'string' ? obj.text.slice(0, MAX_BLOCK_TEXT_LENGTH) : '';
    return {
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : createId('blk'),
      type,
      text,
      ...(type === 'checkbox' ? { checked: Boolean(obj.checked) } : {}),
      ...(obj.bold ? { bold: true } : {}),
      ...(obj.italic ? { italic: true } : {}),
      ...(obj.underline ? { underline: true } : {}),
      ...(obj.strikethrough ? { strikethrough: true } : {}),
    };
  });
}

export function sanitizeNote(note: StickyNote): StickyNote {
  const cleanedBlocks = note.blocks
    .slice(0, MAX_NOTE_BLOCKS)
    .map((block) => ({
      id: block.id || createId('blk'),
      type: normalizeBlockType(block.type),
      text: block.text.slice(0, MAX_BLOCK_TEXT_LENGTH),
      ...(block.type === 'checkbox' ? { checked: Boolean(block.checked) } : {}),
      ...(block.bold ? { bold: true } : {}),
      ...(block.italic ? { italic: true } : {}),
      ...(block.underline ? { underline: true } : {}),
      ...(block.strikethrough ? { strikethrough: true } : {}),
    }));

  const nonEmptyBlocks = cleanedBlocks.filter((b) => b.text.trim().length > 0);
  const title = note.title.trim().slice(0, MAX_NOTE_TITLE_LENGTH);

  return {
    id: note.id || createId('note'),
    title,
    blocks: nonEmptyBlocks.length > 0 ? nonEmptyBlocks : [createNoteBlock('paragraph')],
    align: normalizeAlign(note.align),
    color: normalizeColor(note.color),
    pinned: Boolean(note.pinned),
    createdAt: note.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function isNoteEmpty(note: StickyNote): boolean {
  const hasTitle = note.title.trim().length > 0;
  const hasBlockText = note.blocks.some((b) => b.text.trim().length > 0);
  return !hasTitle && !hasBlockText;
}

export function getChecklistStats(note: StickyNote): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const block of note.blocks) {
    if (block.type === 'checkbox' && block.text.trim().length > 0) {
      total += 1;
      if (block.checked) done += 1;
    }
  }
  return { done, total };
}

export function getNoteColorClass(color: NoteColor): string {
  return (
    NOTE_COLOR_OPTIONS.find((opt) => opt.id === color)?.cardClass ?? 'sticky-note-default'
  );
}

export function getAlignClass(align: NoteAlign): string {
  if (align === 'center') return 'text-center';
  if (align === 'right') return 'text-right';
  return 'text-left';
}

export function getBlockFormatClass(block: NoteBlock): string {
  const classes: string[] = [];
  if (block.bold) classes.push('font-bold');
  if (block.italic) classes.push('italic');
  const decorations: string[] = [];
  if (block.underline) decorations.push('underline');
  if (block.strikethrough || (block.type === 'checkbox' && block.checked)) {
    decorations.push('line-through');
  }
  if (decorations.length === 2) {
    classes.push('[text-decoration-line:underline_line-through]');
  } else if (decorations.length === 1) {
    classes.push(decorations[0]!);
  }
  return classes.join(' ');
}

export function noteToPlainText(note: StickyNote): string {
  const lines: string[] = [];
  if (note.title.trim()) lines.push(note.title.trim());
  for (const block of note.blocks) {
    const text = block.text.trim();
    if (!text) continue;
    if (block.type === 'bullet') {
      lines.push(`• ${text}`);
    } else if (block.type === 'checkbox') {
      lines.push(`[${block.checked ? 'x' : ' '}] ${text}`);
    } else {
      lines.push(text);
    }
  }
  return lines.join('\n');
}

export function sortNotes(notes: StickyNote[]): StickyNote[] {
  return [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function filterNotes(
  notes: StickyNote[],
  options: {
    search?: string;
    filter?: 'all' | 'pinned' | 'checklist';
    color?: NoteColor | 'all';
  }
): StickyNote[] {
  const q = (options.search ?? '').trim().toLowerCase();
  const filter = options.filter ?? 'all';
  const color = options.color ?? 'all';

  return sortNotes(
    notes.filter((note) => {
      if (filter === 'pinned' && !note.pinned) return false;
      if (filter === 'checklist' && getChecklistStats(note).total === 0) return false;
      if (color !== 'all' && note.color !== color) return false;
      if (!q) return true;
      if (note.title.toLowerCase().includes(q)) return true;
      return note.blocks.some((b) => b.text.toLowerCase().includes(q));
    })
  );
}

export function formatNoteTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}
