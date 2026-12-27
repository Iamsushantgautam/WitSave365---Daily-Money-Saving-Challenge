import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { requireFirestore } from '@/config/firebase';
import { firestorePaths } from '@/lib/firebase/paths';
import { assertValidChallengeFields } from '@/lib/firebase/validation';
import type { ChallengeRecord, ChallengeStatus, ChallengeType } from '@/types';
import { addDaysToDateString } from '@/utils/dates';
import { calculateChallengeTotalTarget } from '@/utils/savings';

export interface CreateChallengeInput {
  name: string;
  description?: string | null;
  type: ChallengeType;
  startDate: string; // YYYY-MM-DD
  duration: number;
  startingAmount: number; // integer paise
  dailyIncrement: number; // integer paise
  fixedAmount: number; // integer paise
  targetAmount: number; // integer paise
}

export function subscribeToChallenges(
  uid: string,
  onData: (challenges: ChallengeRecord[], meta: { fromCache: boolean; hasPendingWrites: boolean }) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const db = requireFirestore();
  const q = query(
    collection(db, firestorePaths.challenges(uid)),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const items: ChallengeRecord[] = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          name: String(raw.name ?? ''),
          description: raw.description ?? null,
          type: raw.type as ChallengeType,
          startDate: String(raw.startDate ?? ''),
          endDate: raw.endDate ?? null,
          duration: Number(raw.duration ?? 365),
          startingAmount: Number(raw.startingAmount ?? 0),
          dailyIncrement: Number(raw.dailyIncrement ?? 0),
          fixedAmount: Number(raw.fixedAmount ?? 0),
          targetAmount: Number(raw.targetAmount ?? 0),
          status: (raw.status as ChallengeStatus) ?? 'active',
          pausedAt: raw.pausedAt ?? null,
          totalPausedDays: Number(raw.totalPausedDays ?? 0),
          createdAt: raw.createdAt,
          updatedAt: raw.updatedAt,
        };
      });
      onData(items, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      });
    },
    (err) => onError(err)
  );
}

export async function createChallenge(
  uid: string,
  input: CreateChallengeInput,
  customId?: string
): Promise<string> {
  const db = requireFirestore();
  const colRef = collection(db, firestorePaths.challenges(uid));
  const docRef = customId ? doc(colRef, customId) : doc(colRef);

  const duration = Math.max(1, Math.min(3650, Math.floor(input.duration)));
  const startingAmount = Math.round(input.startingAmount);
  const dailyIncrement = Math.round(input.dailyIncrement);
  const fixedAmount = Math.round(input.fixedAmount);
  const computedTarget = Math.round(
    calculateChallengeTotalTarget({
      type: input.type,
      duration,
      startingAmount,
      dailyIncrement,
      fixedAmount,
      targetAmount: Math.round(input.targetAmount),
    })
  );

  assertValidChallengeFields({
    name: input.name,
    description: input.description,
    type: input.type,
    startDate: input.startDate,
    duration,
    startingAmount,
    dailyIncrement,
    fixedAmount,
    targetAmount: computedTarget,
    status: 'active',
  });

  const endDate = addDaysToDateString(input.startDate, duration - 1);

  await setDoc(docRef, {
    name: input.name.trim(),
    description: input.description?.trim() ? input.description.trim() : null,
    type: input.type,
    startDate: input.startDate,
    endDate: endDate || null,
    duration,
    startingAmount,
    dailyIncrement,
    fixedAmount,
    targetAmount: computedTarget,
    status: 'active' as ChallengeStatus,
    pausedAt: null,
    totalPausedDays: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function updateChallenge(
  uid: string,
  challengeId: string,
  input: Partial<CreateChallengeInput> & {
    status?: ChallengeStatus;
    pausedAt?: string | null;
    totalPausedDays?: number;
  }
): Promise<void> {
  const db = requireFirestore();
  const ref = doc(db, firestorePaths.challenge(uid, challengeId));

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.description !== undefined) {
    payload.description = input.description?.trim() ? input.description.trim() : null;
  }
  if (input.type !== undefined) payload.type = input.type;
  if (input.startDate !== undefined) payload.startDate = input.startDate;
  if (input.duration !== undefined) {
    payload.duration = Math.max(1, Math.min(3650, Math.floor(input.duration)));
  }
  if (input.startDate !== undefined && input.duration !== undefined) {
    payload.endDate = addDaysToDateString(input.startDate, Math.floor(input.duration) - 1) || null;
  }
  if (input.startingAmount !== undefined) payload.startingAmount = Math.round(input.startingAmount);
  if (input.dailyIncrement !== undefined) payload.dailyIncrement = Math.round(input.dailyIncrement);
  if (input.fixedAmount !== undefined) payload.fixedAmount = Math.round(input.fixedAmount);
  if (input.targetAmount !== undefined) payload.targetAmount = Math.round(input.targetAmount);
  if (input.status !== undefined) payload.status = input.status;
  if (input.pausedAt !== undefined) payload.pausedAt = input.pausedAt;
  if (input.totalPausedDays !== undefined) {
    payload.totalPausedDays = Math.max(0, Math.round(input.totalPausedDays));
  }

  await updateDoc(ref, payload);
}

/**
 * Recursively deletes all `savings/{dayId}` subcollection documents for a challenge
 * before deleting the challenge document itself.
 */
export async function deleteChallengeRecursive(uid: string, challengeId: string): Promise<void> {
  const db = requireFirestore();
  const savingsSnap = await getDocs(collection(db, firestorePaths.savings(uid, challengeId)));

  const docs = savingsSnap.docs;
  const chunkSize = 400;
  for (let i = 0; i < docs.length; i += chunkSize) {
    const batch = writeBatch(db);
    docs.slice(i, i + chunkSize).forEach((sDoc) => batch.delete(sDoc.ref));
    await batch.commit();
  }

  await deleteDoc(doc(db, firestorePaths.challenge(uid, challengeId)));
}
