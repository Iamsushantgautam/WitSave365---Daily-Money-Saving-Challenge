import { APP_CONFIG } from '@/config/app';
import type {
  ChallengeRecord,
  ComputedDayItem,
  CurrencyCode,
  MonthlySummaryItem,
  SavingsDayEntry,
} from '@/types';
import { buildChallengeDays, computeChallengeSummary, computeMonthlySummaries } from '@/utils/calculations';
import { fromPaise } from '@/utils/currency';
import type { BackupPayload } from '@/lib/validation/backup';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function sanitizeFilePart(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'challenge';
}

export function exportChallengeCsv(
  challenge: ChallengeRecord,
  days: ComputedDayItem[],
  currency: CurrencyCode
) {
  const header = [
    'Day',
    'Date',
    `Target (${currency})`,
    `Actual Saved (${currency})`,
    `Remaining (${currency})`,
    'Status',
    'Note',
  ];

  const rows = days.map((d) => [
    d.dayNumber,
    d.date,
    fromPaise(d.targetAmount).toFixed(2),
    fromPaise(d.actualAmount).toFixed(2),
    fromPaise(d.remainingAmount).toFixed(2),
    d.status,
    d.note,
  ]);

  const csvContent = [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `witsave365-${sanitizeFilePart(challenge.name)}.csv`);
}

export async function exportChallengeExcel(
  challenge: ChallengeRecord,
  days: ComputedDayItem[],
  monthlySummaries: MonthlySummaryItem[],
  currency: CurrencyCode
) {
  // Dynamically loaded on demand to keep initial bundle lean
  const XLSX = await import('xlsx');
  const summary = computeChallengeSummary(challenge, days);

  const summarySheet = XLSX.utils.json_to_sheet([
    { Field: 'Application', Value: `${APP_CONFIG.name} (${APP_CONFIG.parentBrand})` },
    { Field: 'Challenge', Value: challenge.name },
    { Field: 'Type', Value: challenge.type },
    { Field: 'Start Date', Value: challenge.startDate },
    { Field: 'Duration (Days)', Value: challenge.duration },
    { Field: 'Currency', Value: currency },
    { Field: 'Target Amount', Value: fromPaise(summary.targetAmount) },
    { Field: 'Total Saved', Value: fromPaise(summary.totalSaved) },
    { Field: 'Remaining', Value: fromPaise(summary.remainingAmount) },
    { Field: 'Completion (%)', Value: summary.completionPercent },
    { Field: 'Completed Days', Value: summary.completedDays + summary.extraDays },
    { Field: 'Partial Days', Value: summary.partialDays },
    { Field: 'Missed Days', Value: summary.missedDays },
    { Field: 'Current Streak', Value: summary.currentStreak },
    { Field: 'Longest Streak', Value: summary.longestStreak },
  ]);

  const dailySheet = XLSX.utils.json_to_sheet(
    days.map((d) => ({
      Day: d.dayNumber,
      Date: d.date,
      Target: fromPaise(d.targetAmount),
      ActualSaved: fromPaise(d.actualAmount),
      Remaining: fromPaise(d.remainingAmount),
      Status: d.status,
      Note: d.note,
    }))
  );

  const monthlySheet = XLSX.utils.json_to_sheet(
    monthlySummaries.map((m) => ({
      Month: m.label,
      Target: fromPaise(m.targetAmount),
      ActualSaved: fromPaise(m.actualAmount),
      CompletionPct: m.completionPercent,
      CompletedDays: m.completedDays,
      PartialDays: m.partialDays,
      MissedDays: m.missedDays,
    }))
  );

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
  XLSX.utils.book_append_sheet(workbook, dailySheet, 'Daily Savings');
  XLSX.utils.book_append_sheet(workbook, monthlySheet, 'Monthly Summary');

  XLSX.writeFile(workbook, `witsave365-${sanitizeFilePart(challenge.name)}.xlsx`);
}

export function exportFullJsonBackup(
  challenges: ChallengeRecord[],
  entriesByChallengeId: Record<string, Record<string, SavingsDayEntry>>,
  currency: CurrencyCode
) {
  const payload: BackupPayload = {
    app: 'WitSave365',
    schemaVersion: APP_CONFIG.schemaVersion,
    exportedAt: new Date().toISOString(),
    currency,
    challenges: challenges.map((c) => {
      const entriesMap = entriesByChallengeId[c.id] ?? {};
      const entries = Object.values(entriesMap)
        .filter((e) => e.actualAmount > 0 || (e.note && e.note.trim().length > 0))
        .sort((a, b) => a.dayNumber - b.dayNumber)
        .map((e) => ({
          dayNumber: e.dayNumber,
          date: e.date,
          actualAmount: e.actualAmount,
          note: e.note ?? '',
          updatedAt: e.updatedAt ?? '',
        }));

      return {
        id: c.id,
        name: c.name,
        description: c.description,
        type: c.type,
        startDate: c.startDate,
        endDate: c.endDate,
        duration: c.duration,
        startingAmount: c.startingAmount,
        dailyIncrement: c.dailyIncrement,
        fixedAmount: c.fixedAmount,
        targetAmount: c.targetAmount,
        status: c.status,
        pausedAt: c.pausedAt,
        totalPausedDays: c.totalPausedDays ?? 0,
        entries,
      };
    }),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const stamp = new Date().toISOString().slice(0, 10);
  downloadBlob(blob, `witsave365-backup-${stamp}.json`);
}

export function getExportSummaries(
  challenge: ChallengeRecord,
  entriesMap: Record<string, SavingsDayEntry>,
  timeZone?: string
) {
  const days = buildChallengeDays(challenge, entriesMap, timeZone);
  const monthlySummaries = computeMonthlySummaries(days);
  return { days, monthlySummaries };
}

export function printSavingsReport() {
  window.print();
}
