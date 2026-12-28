import { describe, expect, it } from 'vitest';
import {
  createEmptyNote,
  createNoteBlock,
  filterNotes,
  getBlockFormatClass,
  getChecklistStats,
  isNoteEmpty,
  noteToPlainText,
  sanitizeNote,
  sortNotes,
} from '@/features/notes/utils/noteHelpers';
import type { StickyNote } from '@/features/notes/types';

describe('sticky note helpers', () => {
  it('detects empty vs non-empty notes', () => {
    const empty = createEmptyNote('paragraph');
    expect(isNoteEmpty(empty)).toBe(true);

    const withTitle: StickyNote = { ...empty, title: 'Savings plan' };
    expect(isNoteEmpty(withTitle)).toBe(false);

    const withText: StickyNote = {
      ...empty,
      blocks: [createNoteBlock('checkbox', 'Save ₹200 today', false)],
    };
    expect(isNoteEmpty(withText)).toBe(false);
  });

  it('computes checklist stats ignoring blank rows', () => {
    const note: StickyNote = {
      ...createEmptyNote('checkbox'),
      blocks: [
        createNoteBlock('checkbox', 'Pay SIP', true),
        createNoteBlock('checkbox', 'Move spare cash', false),
        createNoteBlock('checkbox', '   ', true),
        createNoteBlock('paragraph', 'Note text'),
      ],
    };
    expect(getChecklistStats(note)).toEqual({ done: 1, total: 2 });
  });

  it('sanitizes blank blocks while preserving one editable block', () => {
    const note: StickyNote = {
      ...createEmptyNote('paragraph'),
      title: '  My goals  ',
      blocks: [
        createNoteBlock('paragraph', '   '),
        createNoteBlock('bullet', 'Save on weekends'),
      ],
    };
    const cleaned = sanitizeNote(note);
    expect(cleaned.title).toBe('My goals');
    expect(cleaned.blocks).toHaveLength(1);
    expect(cleaned.blocks[0]?.type).toBe('bullet');
  });

  it('sorts pinned notes first and then by updatedAt descending', () => {
    const oldPinned: StickyNote = {
      ...createEmptyNote(),
      id: 'a',
      pinned: true,
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    const newerNormal: StickyNote = {
      ...createEmptyNote(),
      id: 'b',
      pinned: false,
      updatedAt: '2026-05-01T00:00:00.000Z',
    };
    const olderNormal: StickyNote = {
      ...createEmptyNote(),
      id: 'c',
      pinned: false,
      updatedAt: '2026-02-01T00:00:00.000Z',
    };
    expect(sortNotes([olderNormal, newerNormal, oldPinned]).map((n) => n.id)).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('filters by search query, pinned, checklist, and color', () => {
    const notes: StickyNote[] = [
      {
        ...createEmptyNote(),
        id: '1',
        title: 'Monthly Budget',
        color: 'blue',
        pinned: true,
        blocks: [createNoteBlock('paragraph', 'Track groceries')],
      },
      {
        ...createEmptyNote(),
        id: '2',
        title: 'Weekend Tasks',
        color: 'amber',
        pinned: false,
        blocks: [createNoteBlock('checkbox', 'Transfer to RD', false)],
      },
    ];

    expect(filterNotes(notes, { search: 'groceries' }).map((n) => n.id)).toEqual(['1']);
    expect(filterNotes(notes, { filter: 'pinned' }).map((n) => n.id)).toEqual(['1']);
    expect(filterNotes(notes, { filter: 'checklist' }).map((n) => n.id)).toEqual(['2']);
    expect(filterNotes(notes, { color: 'amber' }).map((n) => n.id)).toEqual(['2']);
  });

  it('formats inline block text styles and plain-text copy output', () => {
    const block = {
      ...createNoteBlock('paragraph', 'Important target'),
      bold: true,
      italic: true,
      underline: true,
      strikethrough: true,
    };
    const cls = getBlockFormatClass(block);
    expect(cls).toContain('font-bold');
    expect(cls).toContain('italic');
    expect(cls).toContain('[text-decoration-line:underline_line-through]');

    const note: StickyNote = {
      ...createEmptyNote(),
      title: 'Savings Plan',
      color: 'charcoal',
      blocks: [
        createNoteBlock('paragraph', 'Daily habit'),
        createNoteBlock('bullet', 'Track expenses'),
        createNoteBlock('checkbox', 'Save ₹100', true),
      ],
    };
    expect(noteToPlainText(note)).toBe(
      'Savings Plan\nDaily habit\n• Track expenses\n[x] Save ₹100'
    );
  });
});
