import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { firestoreDb } from '@/config/firebase';
import { firestorePaths } from '@/lib/firebase/paths';
import type { NotesSyncMode, StickyNote } from '@/features/notes/types';
import {
  normalizeAlign,
  normalizeBlocks,
  normalizeColor,
  sortNotes,
} from '@/features/notes/utils/noteHelpers';

function storageKey(uid: string): string {
  return `witsave365_sticky_notes_${uid}`;
}

export function readLocalNotes(uid: string): StickyNote[] {
  if (typeof window === 'undefined' || !uid) return [];
  try {
    const raw = window.localStorage.getItem(storageKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return sortNotes(
      parsed.map((item) => {
        const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        return {
          id: typeof obj.id === 'string' ? obj.id : '',
          title: typeof obj.title === 'string' ? obj.title : '',
          blocks: normalizeBlocks(obj.blocks),
          align: normalizeAlign(obj.align),
          color: normalizeColor(obj.color),
          pinned: Boolean(obj.pinned),
          createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
          updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
        };
      }).filter((n) => Boolean(n.id))
    );
  } catch {
    return [];
  }
}

export function writeLocalNotes(uid: string, notes: StickyNote[]): void {
  if (typeof window === 'undefined' || !uid) return;
  try {
    window.localStorage.setItem(storageKey(uid), JSON.stringify(sortNotes(notes)));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = 'code' in err ? String((err as { code: unknown }).code) : '';
  return code === 'permission-denied';
}

function serializeBlocksForFirestore(note: StickyNote) {
  return note.blocks.map((block) => ({
    id: block.id,
    type: block.type,
    text: block.text,
    ...(block.type === 'checkbox' ? { checked: Boolean(block.checked) } : {}),
    ...(block.bold ? { bold: true } : {}),
    ...(block.italic ? { italic: true } : {}),
    ...(block.underline ? { underline: true } : {}),
    ...(block.strikethrough ? { strikethrough: true } : {}),
  }));
}

function parseFirestoreTimestamp(raw: unknown, fallback: string): string {
  if (typeof raw === 'string' && raw) return raw;
  if (raw && typeof raw === 'object' && 'toDate' in raw) {
    try {
      const d = (raw as { toDate: () => Date }).toDate();
      if (d instanceof Date && !Number.isNaN(d.getTime())) return d.toISOString();
    } catch {
      // Fallback below
    }
  }
  return fallback;
}

export function subscribeToNotes(
  uid: string,
  onData: (notes: StickyNote[], mode: NotesSyncMode) => void
): Unsubscribe {
  // Always hydrate instantly from localStorage so refresh feels instant and offline works
  onData(readLocalNotes(uid), 'local');

  if (!firestoreDb) {
    return () => {};
  }

  const colRef = collection(firestoreDb, firestorePaths.notes(uid));
  return onSnapshot(
    colRef,
    (snapshot) => {
      const cloudNotes: StickyNote[] = snapshot.docs.map((docSnap) => {
        const raw = docSnap.data();
        const fallbackNow = new Date().toISOString();
        return {
          id: docSnap.id,
          title: typeof raw.title === 'string' ? raw.title : '',
          blocks: normalizeBlocks(raw.blocks),
          align: normalizeAlign(raw.align),
          color: normalizeColor(raw.color),
          pinned: Boolean(raw.pinned),
          createdAt: parseFirestoreTimestamp(raw.clientCreatedAt ?? raw.createdAt, fallbackNow),
          updatedAt: parseFirestoreTimestamp(raw.clientUpdatedAt ?? raw.updatedAt, fallbackNow),
        };
      });

      const localNotes = readLocalNotes(uid);
      if (cloudNotes.length === 0 && localNotes.length > 0) {
        // Keep local notes visible when cloud is empty (e.g. before first sync)
        onData(localNotes, 'cloud');
        return;
      }

      const sorted = sortNotes(cloudNotes);
      writeLocalNotes(uid, sorted);
      onData(sorted, 'cloud');
    },
    (err) => {
      if (isPermissionDeniedError(err)) {
        // Gracefully stay in local mode when updated Firestore rules are not deployed yet
        onData(readLocalNotes(uid), 'local');
        return;
      }
      onData(readLocalNotes(uid), 'local');
    }
  );
}

export async function saveNoteRecord(
  uid: string,
  note: StickyNote,
  mode: NotesSyncMode
): Promise<NotesSyncMode> {
  const existing = readLocalNotes(uid);
  const idx = existing.findIndex((n) => n.id === note.id);
  const updated =
    idx >= 0
      ? existing.map((n, i) => (i === idx ? note : n))
      : [note, ...existing];
  writeLocalNotes(uid, updated);

  if (!firestoreDb || mode === 'local') {
    return 'local';
  }

  try {
    const ref = doc(firestoreDb, firestorePaths.note(uid, note.id));
    const snap = await getDoc(ref);
    const sharedPayload = {
      title: note.title,
      blocks: serializeBlocksForFirestore(note),
      align: note.align,
      color: note.color,
      pinned: note.pinned,
      clientCreatedAt: note.createdAt,
      clientUpdatedAt: note.updatedAt,
      updatedAt: serverTimestamp(),
    };

    if (snap.exists()) {
      await updateDoc(ref, sharedPayload);
    } else {
      await setDoc(ref, {
        ...sharedPayload,
        createdAt: serverTimestamp(),
      });
    }
    return 'cloud';
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      return 'local';
    }
    return 'local';
  }
}

export async function deleteNoteRecord(
  uid: string,
  noteId: string,
  mode: NotesSyncMode
): Promise<void> {
  const existing = readLocalNotes(uid);
  writeLocalNotes(
    uid,
    existing.filter((n) => n.id !== noteId)
  );

  if (!firestoreDb || mode === 'local') {
    return;
  }

  try {
    await deleteDoc(doc(firestoreDb, firestorePaths.note(uid, noteId)));
  } catch {
    // Already removed locally; ignore if rules are not yet deployed or offline
  }
}
