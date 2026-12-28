export type NoteBlockType = 'paragraph' | 'bullet' | 'checkbox';

export type NoteAlign = 'left' | 'center' | 'right';

export type NoteColor =
  | 'amber'
  | 'green'
  | 'rose'
  | 'violet'
  | 'blue'
  | 'default'
  | 'charcoal';

export interface NoteBlock {
  id: string;
  type: NoteBlockType;
  text: string;
  checked?: boolean;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
}

export interface StickyNote {
  id: string;
  title: string;
  blocks: NoteBlock[];
  align: NoteAlign;
  color: NoteColor;
  pinned: boolean;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export type NotesSyncMode = 'cloud' | 'local';

export interface StickyNoteColorMeta {
  id: NoteColor;
  label: string;
  cardClass: string;
  swatchHex: string;
  swatchClass: string;
}

export const NOTE_COLOR_OPTIONS: StickyNoteColorMeta[] = [
  {
    id: 'amber',
    label: 'Yellow',
    cardClass: 'sticky-note-amber',
    swatchHex: '#facc15',
    swatchClass: 'bg-[#fef08a] border-[#eab308] dark:bg-[#713f12]/70 dark:border-[#facc15]',
  },
  {
    id: 'green',
    label: 'Green',
    cardClass: 'sticky-note-green',
    swatchHex: '#86efac',
    swatchClass: 'bg-[#bbf7d0] border-[#22c55e] dark:bg-[#14532d]/70 dark:border-[#4ade80]',
  },
  {
    id: 'rose',
    label: 'Pink',
    cardClass: 'sticky-note-rose',
    swatchHex: '#f9a8d4',
    swatchClass: 'bg-[#fbcfe8] border-[#ec4899] dark:bg-[#831843]/70 dark:border-[#f472b6]',
  },
  {
    id: 'violet',
    label: 'Purple',
    cardClass: 'sticky-note-violet',
    swatchHex: '#c4b5fd',
    swatchClass: 'bg-[#ddd6fe] border-[#8b5cf6] dark:bg-[#4c1d95]/70 dark:border-[#a78bfa]',
  },
  {
    id: 'blue',
    label: 'Blue',
    cardClass: 'sticky-note-blue',
    swatchHex: '#93c5fd',
    swatchClass: 'bg-[#bfdbfe] border-[#3b82f6] dark:bg-[#1e3a8a]/70 dark:border-[#60a5fa]',
  },
  {
    id: 'default',
    label: 'Gray',
    cardClass: 'sticky-note-default',
    swatchHex: '#d1d5db',
    swatchClass: 'bg-[#e5e7eb] border-[#9ca3af] dark:bg-[#374151] dark:border-[#6b7280]',
  },
  {
    id: 'charcoal',
    label: 'Charcoal',
    cardClass: 'sticky-note-charcoal',
    swatchHex: '#4b5563',
    swatchClass: 'bg-[#4b5563] border-[#374151] dark:bg-[#1f2937] dark:border-[#4b5563]',
  },
];

export const MAX_NOTE_TITLE_LENGTH = 120;
export const MAX_NOTE_BLOCKS = 100;
export const MAX_BLOCK_TEXT_LENGTH = 1000;
