import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { APP_CONFIG } from '@/config/app';
import { requireFirestore } from '@/config/firebase';
import { buildDayId, firestorePaths } from '@/lib/firebase/paths';
import { assertValidSavingEntryFields } from '@/lib/firebase/validation';
import type { SavingsDayEntry } from '@/types';

export interface SavingsSnapshotMeta {
  fromCache: boolean;
  hasPendingWrites: boolean;
}

function mapSavingDoc(id: string, raw: Record<string, unknown>): SavingsDayEntry {
  const dayNumFromId = Number(id.replace(/^day-/, ''));
  const dayNumber = Number(raw.dayNumber ?? (Number.isFinite(dayNumFromId) ? dayNumFromId : 0));
  return {
    dayNumber,
    date: String(raw.date ?? ''),
    actualAmount: Math.max(0, Math.round(Number(raw.actualAmount ?? 0))),
    note: String(raw.note ?? ''),
    updatedAt: String(raw.clientUpdatedAt ?? ''),
  };
}

/**
 * Subscribe to persisted daily savings documents under:
 *   witsave365/users/accounts/{uid}/challenges/{challengeId}/savings/{dayId}
 * Only actual saved/noted days are stored — never 365 empty docs.
 */
export function subscribeToChallengeSavings(
  uid: string,
  challengeId: string,
  onData: (entriesByDay: Record<string, SavingsDayEntry>, meta: SavingsSnapshotMeta) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const db = requireFirestore();
  const colRef = collection(db, firestorePaths.savings(uid, challengeId));

  return onSnapshot(
    colRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      const merged: Record<string, SavingsDayEntry> = {};
      snapshot.forEach((docSnap) => {
        const entry = mapSavingDoc(docSnap.id, docSnap.data());
        if (entry.dayNumber >= 1) {
          merged[String(entry.dayNumber)] = entry;
        }
      });

      onData(merged, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      });
    },
    (err) => onError(err)
  );
}

/**
 * Fetch all savings entries for a challenge once (used for JSON backup export).
 */
export async function fetchChallengeSavingsOnce(
  uid: string,
  challengeId: string
): Promise<Record<string, SavingsDayEntry>> {
  const db = requireFirestore();
  const snap = await getDocs(collection(db, firestorePaths.savings(uid, challengeId)));
  const merged: Record<string, SavingsDayEntry> = {};
  snap.forEach((docSnap) => {
    const entry = mapSavingDoc(docSnap.id, docSnap.data());
    if (entry.dayNumber >= 1) {
      merged[String(entry.dayNumber)] = entry;
    }
  });
  return merged;
}

/**
 * Save a single day record at deterministic ID `savings/day-XXXX` to prevent duplicates.
 * Preserves immutable `createdAt` on updates to satisfy strict Firestore Security Rules.
 */
export async function saveDayEntry(params: {
  uid: string;
  challengeId: string;
  dayNumber: number;
  date: string; // YYYY-MM-DD
  actualAmount: number; // integer paise
  note: string;
}): Promise<void> {
  const dayNumber = Math.floor(params.dayNumber);
  const actualAmount = Math.max(0, Math.round(params.actualAmount));
  const note = params.note.trim().slice(0, APP_CONFIG.maxNoteLength);

  assertValidSavingEntryFields({
    dayNumber,
    date: params.date,
    actualAmount,
    note,
  });

  const db = requireFirestore();
  const dayId = buildDayId(dayNumber);
  const dayRef = doc(db, firestorePaths.savingDay(params.uid, params.challengeId, dayId));
  const existing = await getDoc(dayRef);

  const clientUpdatedAt = new Date().toISOString();

  if (existing.exists()) {
    await updateDoc(dayRef, {
      date: params.date,
      actualAmount,
      note,
      clientUpdatedAt,
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(dayRef, {
      dayNumber,
      date: params.date,
      actualAmount,
      note,
      clientUpdatedAt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

/**
 * Delete a single day document (`savings/day-XXXX`) when undoing an entry.
 */
export async function deleteDayEntry(params: {
  uid: string;
  challengeId: string;
  dayNumber: number;
  date: string;
}): Promise<void> {
  const db = requireFirestore();
  const dayId = buildDayId(params.dayNumber);
  const dayRef = doc(db, firestorePaths.savingDay(params.uid, params.challengeId, dayId));
  await deleteDoc(dayRef);
}

/**
 * Bulk-import validated day entries into a newly created challenge using Firestore batches.
 * Uses deterministic `day-XXXX` IDs so duplicate day records cannot be created.
 */
export async function importChallengeEntries(
  uid: string,
  challengeId: string,
  entries: SavingsDayEntry[]
): Promise<void> {
  const db = requireFirestore();

  // Deduplicate entries by deterministic dayNumber
  const deduped = new Map<number, SavingsDayEntry>();
  for (const entry of entries) {
    const dayNumber = Math.floor(entry.dayNumber);
    const actualAmount = Math.max(0, Math.round(entry.actualAmount));
    const note = entry.note.trim().slice(0, APP_CONFIG.maxNoteLength);
    assertValidSavingEntryFields({
      dayNumber,
      date: entry.date,
      actualAmount,
      note,
    });
    deduped.set(dayNumber, {
      dayNumber,
      date: entry.date,
      actualAmount,
      note,
      updatedAt: entry.updatedAt || new Date().toISOString(),
    });
  }

  const list = Array.from(deduped.values());
  const chunkSize = 400;
  for (let i = 0; i < list.length; i += chunkSize) {
    const batch = writeBatch(db);
    list.slice(i, i + chunkSize).forEach((entry) => {
      const dayId = buildDayId(entry.dayNumber);
      const ref = doc(db, firestorePaths.savingDay(uid, challengeId, dayId));
      batch.set(ref, {
        dayNumber: entry.dayNumber,
        date: entry.date,
        actualAmount: entry.actualAmount,
        note: entry.note,
        clientUpdatedAt: entry.updatedAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  }
}
