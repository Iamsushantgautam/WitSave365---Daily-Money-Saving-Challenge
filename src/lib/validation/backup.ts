import { z } from 'zod';
import { APP_CONFIG } from '@/config/app';
import { isValidIsoDate } from '@/lib/firebase/validation';

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
  .refine((val) => isValidIsoDate(val), 'Invalid calendar date');

export const challengeTypeSchema = z.enum([
  'incremental',
  'fixed',
  'reverse',
  'custom_incremental',
  'goal_based',
  'flexible',
]);

export const challengeStatusSchema = z.enum(['active', 'paused', 'completed', 'archived']);

export const backupEntrySchema = z.object({
  dayNumber: z.number().int().min(1).max(APP_CONFIG.maxDurationDays),
  date: isoDateSchema,
  actualAmount: z.number().int().min(0).max(APP_CONFIG.maxAmountPaise),
  note: z.string().max(APP_CONFIG.maxNoteLength).default(''),
  updatedAt: z.string().optional().default(''),
});

export const backupChallengeSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  name: z.string().trim().min(1).max(APP_CONFIG.maxChallengeNameLength),
  description: z.string().max(APP_CONFIG.maxChallengeDescriptionLength).nullable().optional().default(null),
  type: challengeTypeSchema,
  startDate: isoDateSchema,
  endDate: isoDateSchema.nullable().optional().default(null),
  duration: z.number().int().min(1).max(APP_CONFIG.maxDurationDays),
  startingAmount: z.number().int().min(0).max(APP_CONFIG.maxAmountPaise).default(0),
  dailyIncrement: z.number().int().min(0).max(APP_CONFIG.maxAmountPaise).default(0),
  fixedAmount: z.number().int().min(0).max(APP_CONFIG.maxAmountPaise).default(0),
  targetAmount: z.number().int().min(0).max(APP_CONFIG.maxAmountPaise).default(0),
  status: challengeStatusSchema.default('active'),
  pausedAt: isoDateSchema.nullable().optional().default(null),
  totalPausedDays: z.number().int().min(0).max(APP_CONFIG.maxDurationDays).default(0),
  entries: z.array(backupEntrySchema).default([]),
});

export const backupPayloadSchema = z.object({
  app: z.literal('WitSave365'),
  schemaVersion: z.number().int().min(1).max(10),
  exportedAt: z.string(),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).default('INR'),
  challenges: z.array(backupChallengeSchema).max(50),
});

export type BackupPayload = z.infer<typeof backupPayloadSchema>;
export type BackupChallenge = z.infer<typeof backupChallengeSchema>;
export type BackupEntry = z.infer<typeof backupEntrySchema>;
