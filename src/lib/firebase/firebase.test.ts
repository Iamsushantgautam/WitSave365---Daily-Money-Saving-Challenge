import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildDayId, firestorePaths } from '@/lib/firebase/paths';
import {
  assertValidChallengeFields,
  assertValidDayNumber,
  assertValidIsoDate,
  assertValidPaise,
  assertValidSavingEntryFields,
  isValidIsoDate,
} from '@/lib/firebase/validation';
import { parseCurrencyInputToPaise } from '@/utils/currency';
import {
  detectLocalStorageData,
  dismissLocalMigrationPrompt,
} from '@/lib/firebase/localMigration';
import { getFriendlyErrorMessage } from '@/utils/errors';

describe('Firestore path hierarchy & isolation', () => {
  it('builds the exact requested witsave365/users/accounts/{uid} hierarchy', () => {
    expect(firestorePaths.account('userA')).toBe('witsave365/users/accounts/userA');
    expect(firestorePaths.preferences('userA')).toBe(
      'witsave365/users/accounts/userA/settings/preferences'
    );
    expect(firestorePaths.challenges('userA')).toBe(
      'witsave365/users/accounts/userA/challenges'
    );
    expect(firestorePaths.challenge('userA', 'c1')).toBe(
      'witsave365/users/accounts/userA/challenges/c1'
    );
    expect(firestorePaths.savings('userA', 'c1')).toBe(
      'witsave365/users/accounts/userA/challenges/c1/savings'
    );
    expect(firestorePaths.savingDay('userA', 'c1', buildDayId(7))).toBe(
      'witsave365/users/accounts/userA/challenges/c1/savings/day-0007'
    );
  });

  it('produces deterministic zero-padded day IDs to prevent duplicates', () => {
    expect(buildDayId(1)).toBe('day-0001');
    expect(buildDayId(42)).toBe('day-0042');
    expect(buildDayId(365)).toBe('day-0365');
    expect(buildDayId(1000)).toBe('day-1000');
  });

  it('isolates paths between different user UIDs', () => {
    expect(firestorePaths.account('uid-1')).not.toBe(firestorePaths.account('uid-2'));
    expect(firestorePaths.savings('uid-1', 'c1')).not.toBe(
      firestorePaths.savings('uid-2', 'c1')
    );
  });
});

describe('Firestore field validation', () => {
  it('accepts valid integer paise and rejects negative or floating values', () => {
    expect(assertValidPaise(0)).toBe(0);
    expect(assertValidPaise(6679500)).toBe(6679500);
    expect(() => assertValidPaise(-1)).toThrow(/non-negative integer/);
    expect(() => assertValidPaise(10.5)).toThrow(/non-negative integer/);
    expect(() => assertValidPaise(100_000_000_001)).toThrow(/maximum allowed/);
  });

  it('validates ISO dates and day numbers', () => {
    expect(assertValidIsoDate('2027-01-01')).toBe('2027-01-01');
    expect(isValidIsoDate('2028-02-29')).toBe(true); // leap year
    expect(isValidIsoDate('2027-02-29')).toBe(false); // non-leap year
    expect(isValidIsoDate('2027-13-01')).toBe(false);
    expect(() => assertValidIsoDate('01-01-2027')).toThrow(/YYYY-MM-DD/);
    expect(() => assertValidIsoDate('2027-02-31')).toThrow(/valid calendar date/);
    expect(assertValidDayNumber(1)).toBe(1);
    expect(assertValidDayNumber(365)).toBe(365);
    expect(() => assertValidDayNumber(0)).toThrow();
    expect(() => assertValidDayNumber(1.5)).toThrow();
  });

  it('parses currency inputs safely and rejects invalid formats', () => {
    expect(parseCurrencyInputToPaise('100')).toBe(10000);
    expect(parseCurrencyInputToPaise('1,250.50')).toBe(125050);
    expect(parseCurrencyInputToPaise('-10')).toBeNull();
    expect(parseCurrencyInputToPaise('12.345')).toBeNull();
    expect(parseCurrencyInputToPaise('1e5')).toBeNull();
    expect(parseCurrencyInputToPaise('abc')).toBeNull();
    expect(parseCurrencyInputToPaise('999999999999999999')).toBeNull();
  });

  it('validates challenge fields and rejects malformed configs', () => {
    expect(() =>
      assertValidChallengeFields({
        name: '365-Day Challenge',
        description: 'Daily saving goal',
        type: 'incremental',
        startDate: '2027-01-01',
        duration: 365,
        startingAmount: 100,
        dailyIncrement: 100,
        fixedAmount: 0,
        targetAmount: 6679500,
        status: 'active',
      })
    ).not.toThrow();

    expect(() =>
      assertValidChallengeFields({
        name: 'A',
        type: 'incremental',
        startDate: '2027-01-01',
        duration: 365,
        startingAmount: 100,
        dailyIncrement: 100,
        fixedAmount: 0,
        targetAmount: 6679500,
      })
    ).toThrow(/Challenge name/);

    expect(() =>
      assertValidChallengeFields({
        name: '',
        type: 'incremental',
        startDate: '2027-01-01',
        duration: 365,
        startingAmount: 100,
        dailyIncrement: 100,
        fixedAmount: 0,
        targetAmount: 6679500,
      })
    ).toThrow(/Challenge name/);

    expect(() =>
      assertValidChallengeFields({
        name: 'Bad Duration',
        type: 'fixed',
        startDate: '2027-01-01',
        duration: 0,
        startingAmount: 0,
        dailyIncrement: 0,
        fixedAmount: 1000,
        targetAmount: 0,
      })
    ).toThrow(/Duration/);
  });

  it('validates saving entry fields and note length', () => {
    expect(() =>
      assertValidSavingEntryFields({
        dayNumber: 1,
        date: '2027-01-01',
        actualAmount: 10000,
        note: 'Deposited to RD',
      })
    ).not.toThrow();

    expect(() =>
      assertValidSavingEntryFields({
        dayNumber: 1,
        date: '2027-01-01',
        actualAmount: 10000,
        note: 'x'.repeat(241),
      })
    ).toThrow(/Note cannot exceed/);
  });
});

describe('LocalStorage migration detection and preservation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('returns null when no legacy localStorage data exists', () => {
    expect(detectLocalStorageData('uid-abc')).toBeNull();
  });

  it('detects and deduplicates valid legacy challenge data without deleting it', () => {
    const sample = {
      name: 'Legacy 365',
      type: 'fixed',
      startDate: '2026-01-01',
      duration: 30,
      startingAmount: 0,
      dailyIncrement: 0,
      fixedAmount: 5000,
      targetAmount: 150000,
      status: 'active',
      entries: [
        { dayNumber: 1, date: '2026-01-01', actualAmount: 5000, note: 'Day 1' },
      ],
    };
    window.localStorage.setItem('witsave365_challenges', JSON.stringify([sample, sample]));

    const detected = detectLocalStorageData('uid-1');
    expect(detected).not.toBeNull();
    expect(detected?.challenges).toHaveLength(1);
    expect(detected?.totalEntries).toBe(1);
    // Original localStorage key stays untouched
    expect(window.localStorage.getItem('witsave365_challenges')).not.toBeNull();
  });

  it('preserves localStorage data when prompt is dismissed', () => {
    const sample = [
      {
        name: 'Keep Local',
        type: 'fixed',
        startDate: '2026-01-01',
        duration: 7,
        fixedAmount: 1000,
        targetAmount: 7000,
        entries: [],
      },
    ];
    window.localStorage.setItem('witsave365_challenges', JSON.stringify(sample));
    dismissLocalMigrationPrompt('uid-2');

    expect(detectLocalStorageData('uid-2')).toBeNull();
    expect(window.localStorage.getItem('witsave365_challenges')).not.toBeNull();
  });
});

describe('Firebase error handling', () => {
  it('maps auth and firestore error codes to friendly messages', () => {
    expect(getFriendlyErrorMessage({ code: 'auth/invalid-credential' })).toMatch(
      /Incorrect email or password/
    );
    expect(getFriendlyErrorMessage({ code: 'auth/email-already-in-use' })).toMatch(
      /already exists/
    );
    expect(getFriendlyErrorMessage({ code: 'permission-denied' })).toMatch(/permission/i);
    expect(getFriendlyErrorMessage({ code: 'resource-exhausted' })).toMatch(/JSON backup/);
  });
});
