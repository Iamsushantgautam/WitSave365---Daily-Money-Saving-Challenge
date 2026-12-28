/**
 * Centralized Firestore paths for WitSave365.
 * Exact hierarchy:
 *   witsave365/
 *     users/
 *       accounts/
 *         {uid}/
 *           challenges/
 *             {challengeId}/
 *               savings/
 *                 {dayId}
 *           settings/
 *             preferences
 *           notes/
 *             {noteId}
 */
export const FIRESTORE_ROOT = 'witsave365/users/accounts';

export function buildDayId(dayNumber: number): string {
  const safe = Math.max(1, Math.min(3650, Math.floor(dayNumber)));
  return `day-${String(safe).padStart(4, '0')}`;
}

export const firestorePaths = {
  accounts: () => FIRESTORE_ROOT,
  account: (uid: string) => `${FIRESTORE_ROOT}/${uid}`,
  preferences: (uid: string) => `${FIRESTORE_ROOT}/${uid}/settings/preferences`,
  challenges: (uid: string) => `${FIRESTORE_ROOT}/${uid}/challenges`,
  challenge: (uid: string, challengeId: string) =>
    `${FIRESTORE_ROOT}/${uid}/challenges/${challengeId}`,
  savings: (uid: string, challengeId: string) =>
    `${FIRESTORE_ROOT}/${uid}/challenges/${challengeId}/savings`,
  savingDay: (uid: string, challengeId: string, dayId: string) =>
    `${FIRESTORE_ROOT}/${uid}/challenges/${challengeId}/savings/${dayId}`,
  notes: (uid: string) => `${FIRESTORE_ROOT}/${uid}/notes`,
  note: (uid: string, noteId: string) => `${FIRESTORE_ROOT}/${uid}/notes/${noteId}`,
} as const;
