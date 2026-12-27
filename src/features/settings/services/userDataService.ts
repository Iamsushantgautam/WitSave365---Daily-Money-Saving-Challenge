import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { requireFirestore } from '@/config/firebase';
import { firestorePaths } from '@/lib/firebase/paths';
import { deleteChallengeRecursive } from '@/features/challenges/services/challengeService';

export interface CleanupProgress {
  step: string;
  completed: number;
  total: number;
}

/**
 * Explicitly deletes all WitSave365 data for a user under:
 *   witsave365/users/accounts/{uid}/
 * Removes every challenge + its `savings/{dayId}` subcollection, `settings/preferences`,
 * and finally the user account doc itself.
 */
export async function deleteAllWitSave365UserData(
  uid: string,
  onProgress?: (progress: CleanupProgress) => void
): Promise<void> {
  const db = requireFirestore();
  const challengesSnap = await getDocs(collection(db, firestorePaths.challenges(uid)));
  const challengeIds = challengesSnap.docs.map((d) => d.id);
  const totalSteps = challengeIds.length + 2;

  for (let i = 0; i < challengeIds.length; i += 1) {
    const id = challengeIds[i]!;
    onProgress?.({
      step: `Deleting challenge ${i + 1} of ${challengeIds.length}...`,
      completed: i,
      total: totalSteps,
    });
    await deleteChallengeRecursive(uid, id);
  }

  onProgress?.({
    step: 'Removing preferences...',
    completed: challengeIds.length,
    total: totalSteps,
  });
  await deleteDoc(doc(db, firestorePaths.preferences(uid)));

  onProgress?.({
    step: 'Removing account profile...',
    completed: challengeIds.length + 1,
    total: totalSteps,
  });
  await deleteDoc(doc(db, firestorePaths.account(uid)));

  onProgress?.({
    step: 'Cleanup complete',
    completed: totalSteps,
    total: totalSteps,
  });
}
