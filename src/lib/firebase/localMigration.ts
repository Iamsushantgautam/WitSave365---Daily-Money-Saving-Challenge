import { z } from 'zod';
import { backupChallengeSchema, type BackupChallenge } from '@/lib/validation/backup';
import { createChallenge } from '@/features/challenges/services/challengeService';
import { importChallengeEntries } from '@/features/savings/services/savingsService';
import type { ChallengeRecord } from '@/types';

const MIGRATION_DONE_PREFIX = 'witsave365_migrated_uid_';
const CANDIDATE_KEYS = [
  'witsave365_backup',
  'witsave365_data',
  'witsave365_challenges',
  'witsave365_local_challenges',
] as const;

const legacyArraySchema = z.array(backupChallengeSchema);

export interface DetectedLocalData {
  sourceKeys: string[];
  challenges: BackupChallenge[];
  totalEntries: number;
}

export interface MigrationResult {
  importedChallenges: number;
  skippedDuplicates: number;
  importedEntries: number;
}

/**
 * Scan localStorage for any legacy/pre-cloud WitSave365 challenge data.
 * Does NOT modify or delete anything.
 */
export function detectLocalStorageData(uid: string): DetectedLocalData | null {
  try {
    if (window.localStorage.getItem(`${MIGRATION_DONE_PREFIX}${uid}`) === 'true') {
      return null;
    }

    const foundKeys: string[] = [];
    const challenges: BackupChallenge[] = [];

    for (const key of CANDIDATE_KEYS) {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        continue;
      }

      if (Array.isArray(parsed)) {
        const res = legacyArraySchema.safeParse(parsed);
        if (res.success && res.data.length > 0) {
          foundKeys.push(key);
          challenges.push(...res.data);
        }
      } else if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'challenges' in parsed &&
        Array.isArray((parsed as { challenges: unknown }).challenges)
      ) {
        const res = legacyArraySchema.safeParse((parsed as { challenges: unknown }).challenges);
        if (res.success && res.data.length > 0) {
          foundKeys.push(key);
          challenges.push(...res.data);
        }
      }
    }

    if (challenges.length === 0) return null;

    // Deduplicate within detected payload by (name|startDate)
    const seen = new Set<string>();
    const unique = challenges.filter((c) => {
      const k = `${c.name.trim().toLowerCase()}|${c.startDate}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    const totalEntries = unique.reduce((acc, c) => acc + c.entries.length, 0);
    return { sourceKeys: foundKeys, challenges: unique, totalEntries };
  } catch {
    return null;
  }
}

/**
 * Migrate detected localStorage data into Cloud Firestore with duplicate prevention.
 * IMPORTANT: Original localStorage keys are ONLY marked migrated after all writes succeed.
 * If any Firestore write fails, existing localStorage data is completely preserved.
 */
export async function migrateLocalDataToFirestore(
  uid: string,
  detected: DetectedLocalData,
  existingChallenges: ChallengeRecord[]
): Promise<MigrationResult> {
  const existingKeys = new Set(
    existingChallenges.map((c) => `${c.name.trim().toLowerCase()}|${c.startDate}`)
  );

  let importedChallenges = 0;
  let skippedDuplicates = 0;
  let importedEntries = 0;

  // All writes must succeed before we mark migration complete or archive keys.
  for (const ch of detected.challenges) {
    const key = `${ch.name.trim().toLowerCase()}|${ch.startDate}`;
    if (existingKeys.has(key)) {
      skippedDuplicates += 1;
      continue;
    }

    const newId = await createChallenge(uid, {
      name: ch.name,
      description: ch.description ?? null,
      type: ch.type,
      startDate: ch.startDate,
      duration: ch.duration,
      startingAmount: ch.startingAmount,
      dailyIncrement: ch.dailyIncrement,
      fixedAmount: ch.fixedAmount,
      targetAmount: ch.targetAmount,
    });

    if (ch.entries.length > 0) {
      await importChallengeEntries(
        uid,
        newId,
        ch.entries.map((e) => ({
          dayNumber: e.dayNumber,
          date: e.date,
          actualAmount: e.actualAmount,
          note: e.note,
          updatedAt: e.updatedAt || new Date().toISOString(),
        }))
      );
      importedEntries += ch.entries.length;
    }

    existingKeys.add(key);
    importedChallenges += 1;
  }

  // Only reached when every write succeeded — preserve raw backup snapshot in case user wants it
  try {
    window.localStorage.setItem(`${MIGRATION_DONE_PREFIX}${uid}`, 'true');
  } catch {
    // Ignore storage write failure
  }

  return { importedChallenges, skippedDuplicates, importedEntries };
}

/**
 * Mark migration prompt dismissed without modifying or deleting any localStorage data.
 */
export function dismissLocalMigrationPrompt(uid: string): void {
  try {
    window.localStorage.setItem(`${MIGRATION_DONE_PREFIX}${uid}`, 'true');
  } catch {
    // Ignore storage write failure
  }
}
