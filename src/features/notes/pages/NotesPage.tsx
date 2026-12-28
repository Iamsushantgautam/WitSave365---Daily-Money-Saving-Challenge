import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Pin,
  Plus,
  Search,
  StickyNote as StickyNoteIcon,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { APP_CONFIG } from '@/config/app';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Button } from '@/components/ui/Button';
import { StickyNoteCard } from '@/features/notes/components/StickyNoteCard';
import { StickyNoteInlineEditor } from '@/features/notes/components/StickyNoteInlineEditor';
import {
  deleteNoteRecord,
  saveNoteRecord,
  subscribeToNotes,
} from '@/features/notes/services/notesService';
import type {
  NoteBlockType,
  NoteColor,
  NotesSyncMode,
  StickyNote,
} from '@/features/notes/types';
import {
  createEmptyNote,
  createId,
  filterNotes,
  isNoteEmpty,
  noteToPlainText,
  sanitizeNote,
  sortNotes,
} from '@/features/notes/utils/noteHelpers';
import { useAuth } from '@/hooks/useAuth';
import { usePageMeta } from '@/utils/seo';

export function NotesPage() {
  usePageMeta({
    title: 'Sticky Notes | WitSave365',
    description:
      'Keep quick saving reminders, checklists, bullet lists, and personal notes organized in one place.',
    path: '/app/notes',
  });

  const { user } = useAuth();
  const uid = user?.uid ?? '';

  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [syncMode, setSyncMode] = useState<NotesSyncMode>('local');
  const [search, setSearch] = useState('');

  const [editingNote, setEditingNote] = useState<StickyNote | null>(null);
  const [isNewNote, setIsNewNote] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<StickyNote | null>(null);

  useEffect(() => {
    if (!uid) {
      setNotes([]);
      return;
    }
    const unsub = subscribeToNotes(uid, (items, mode) => {
      setNotes(sortNotes(items));
      setSyncMode(mode);
    });
    return () => unsub();
  }, [uid]);

  const openNewNote = useCallback((type: NoteBlockType = 'paragraph') => {
    setEditingNote(createEmptyNote(type));
    setIsNewNote(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openEditNote = useCallback((note: StickyNote) => {
    setEditingNote(note);
    setIsNewNote(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeEditor = useCallback(() => {
    setEditingNote(null);
    setIsNewNote(false);
  }, []);

  const persistNote = useCallback(
    async (nextNote: StickyNote, successMessage?: string) => {
      if (!uid) return;
      setNotes((prev) => {
        const exists = prev.some((n) => n.id === nextNote.id);
        return sortNotes(
          exists
            ? prev.map((n) => (n.id === nextNote.id ? nextNote : n))
            : [nextNote, ...prev]
        );
      });
      const resolvedMode = await saveNoteRecord(uid, nextNote, syncMode);
      setSyncMode(resolvedMode);
      if (successMessage) toast.success(successMessage);
    },
    [uid, syncMode]
  );

  const handleSaveEditor = useCallback(
    (draft: StickyNote) => {
      if (isNoteEmpty(draft)) {
        if (!isNewNote) {
          setPendingDelete(draft);
        }
        closeEditor();
        return;
      }

      const cleaned = sanitizeNote(draft);

      // Clear search if the saved note wouldn't match it so it is always visible
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matches =
          cleaned.title.toLowerCase().includes(q) ||
          cleaned.blocks.some((b) => b.text.toLowerCase().includes(q));
        if (!matches) setSearch('');
      }

      void persistNote(cleaned, isNewNote ? 'Note saved.' : 'Note updated.');
      closeEditor();
    },
    [isNewNote, persistNote, closeEditor, search]
  );

  const handleTogglePin = useCallback(
    (note: StickyNote) => {
      const updated: StickyNote = {
        ...note,
        pinned: !note.pinned,
        updatedAt: new Date().toISOString(),
      };
      void persistNote(updated, updated.pinned ? 'Note pinned.' : 'Note unpinned.');
    },
    [persistNote]
  );

  const handleChangeColor = useCallback(
    (note: StickyNote, color: NoteColor) => {
      const updated: StickyNote = {
        ...note,
        color,
        updatedAt: new Date().toISOString(),
      };
      void persistNote(updated);
    },
    [persistNote]
  );

  const handleCopyNote = useCallback(async (note: StickyNote) => {
    const text = noteToPlainText(note);
    if (!text) {
      toast.info('Nothing to copy yet.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Note copied.');
    } catch {
      toast.error('Could not copy note.');
    }
  }, []);

  const handleToggleCheckbox = useCallback(
    (note: StickyNote, blockId: string) => {
      const updated: StickyNote = {
        ...note,
        blocks: note.blocks.map((b) =>
          b.id === blockId ? { ...b, checked: !b.checked } : b
        ),
        updatedAt: new Date().toISOString(),
      };
      void persistNote(updated);
    },
    [persistNote]
  );

  const handleDuplicate = useCallback(
    (note: StickyNote) => {
      const now = new Date().toISOString();
      const copy: StickyNote = {
        ...note,
        id: createId('note'),
        title: note.title ? `${note.title} (Copy)` : '',
        blocks: note.blocks.map((b) => ({ ...b, id: createId('blk') })),
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      void persistNote(copy, 'Note duplicated.');
    },
    [persistNote]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!uid || !pendingDelete) return;
    const targetId = pendingDelete.id;
    setPendingDelete(null);
    if (editingNote?.id === targetId) {
      closeEditor();
    }
    setNotes((prev) => prev.filter((n) => n.id !== targetId));
    await deleteNoteRecord(uid, targetId, syncMode);
    toast.success('Note deleted.');
  }, [uid, pendingDelete, syncMode, editingNote?.id, closeEditor]);

  const filteredNotes = useMemo(
    () => filterNotes(notes, { search }),
    [notes, search]
  );

  const pinnedNotes = useMemo(
    () => filteredNotes.filter((n) => n.pinned),
    [filteredNotes]
  );
  const otherNotes = useMemo(
    () => filteredNotes.filter((n) => !n.pinned),
    [filteredNotes]
  );

  return (
    <>
      {editingNote ? (
        /* Dedicated Full Notepad View — hides header, search, and list */
        <StickyNoteInlineEditor
          initialNote={editingNote}
          isNew={isNewNote}
          onClose={closeEditor}
          onSave={handleSaveEditor}
          onCopy={(n) => void handleCopyNote(n)}
          onDelete={setPendingDelete}
        />
      ) : (
        /* Notes Overview / Grid View */
        <div className="space-y-6">
          <PageHeader
            title="Sticky Notes"
            description="Save quick reminders, bullet lists, and checklists alongside your savings goals."
            actions={
              <Button onClick={() => openNewNote('paragraph')}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                New note
              </Button>
            }
          />

          {/* Search */}
          {notes.length > 0 && (
            <div className="relative w-full max-w-sm min-w-0">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                maxLength={APP_CONFIG.maxSearchLength}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                aria-label="Search sticky notes"
                className="h-9 w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-background)] pl-9 pr-8 text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--color-text-muted)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Notes Grid */}
          {notes.length === 0 ? (
            <EmptyState
              icon={StickyNoteIcon}
              title="No sticky notes yet"
              description="Create a quick note, bullet list, or checklist for your monthly budgets, saving goals, or daily reminders."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button onClick={() => openNewNote('paragraph')}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add sticky note
                  </Button>
                  <Button variant="outline" onClick={() => openNewNote('checkbox')}>
                    <CheckSquare className="h-4 w-4" aria-hidden="true" />
                    Add checklist
                  </Button>
                </div>
              }
            />
          ) : filteredNotes.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching notes"
              description="Try a different search term."
              action={
                <Button variant="outline" onClick={() => setSearch('')}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <div className="space-y-6">
              {pinnedNotes.length > 0 && (
                <section aria-label="Pinned notes" className="space-y-3">
                  <h2 className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                    <Pin className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                    Pinned
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
                    {pinnedNotes.map((note) => (
                      <StickyNoteCard
                        key={note.id}
                        note={note}
                        onEdit={openEditNote}
                        onTogglePin={handleTogglePin}
                        onChangeColor={handleChangeColor}
                        onCopy={(n) => void handleCopyNote(n)}
                        onToggleCheckbox={handleToggleCheckbox}
                        onDuplicate={handleDuplicate}
                        onDelete={setPendingDelete}
                      />
                    ))}
                  </div>
                </section>
              )}

              {otherNotes.length > 0 && (
                <section aria-label="All notes" className="space-y-3">
                  {pinnedNotes.length > 0 && (
                    <h2 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                      Others
                    </h2>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
                    {otherNotes.map((note) => (
                      <StickyNoteCard
                        key={note.id}
                        note={note}
                        onEdit={openEditNote}
                        onTogglePin={handleTogglePin}
                        onChangeColor={handleChangeColor}
                        onCopy={(n) => void handleCopyNote(n)}
                        onToggleCheckbox={handleToggleCheckbox}
                        onDuplicate={handleDuplicate}
                        onDelete={setPendingDelete}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete sticky note?"
        description={
          pendingDelete?.title
            ? `"${pendingDelete.title}" will be permanently removed.`
            : 'This note will be permanently removed.'
        }
        confirmLabel="Delete"
        destructive
      />
    </>
  );
}
