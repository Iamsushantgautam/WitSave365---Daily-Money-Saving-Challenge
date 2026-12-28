import type { ChallengeType, CurrencyCode } from '@/types';

export const APP_CONFIG = {
  name: 'WitSave365',
  parentBrand: 'Wit Tools',
  brandAttribution: 'A product of Wit Tools',
  parentBrandUrl: 'https://wit-tools.vercel.app',
  parentBrandDescription:
    'Wit Tools is a collection of practical digital tools designed to simplify everyday tasks for developers, businesses and individuals.',
  tagline: 'Save Daily. Grow Yearly.',
  description:
    'A simple daily savings tracker for the 365-Day Money Saving Challenge and custom savings goals. Track progress at your own pace — never collects or holds real money.',
  defaultCurrency: 'INR' as CurrencyCode,
  defaultChallengeDuration: 365,
  schemaVersion: 1,
  firestoreNamespace: 'witsave365/users/accounts',
  productionOrigin: 'https://witsave365.web.app',
  authActionUrl: 'https://witsave365.web.app/auth/action',
  authContinueUrl: 'https://witsave365.web.app/login',
  supportEmail: 'Sushantgautam@zohomail.in',
  founder: {
    name: 'Sushant Kumar Gautam',
    role: 'Founder & Developer, Wit Tools',
    location: 'Lucknow, India',
    profession: 'MERN & Shopify Developer',
    bio: 'I build practical web applications, Shopify solutions, and Chrome extensions focused on clarity, speed, and everyday usability. As the founder of Wit Tools, I focus on turning simple ideas into reliable products without unnecessary clutter.',
    chromeExtensions: [
      {
        name: 'WitScraper',
        description: 'Shopify product scraper Chrome extension.',
        githubUrl: 'https://github.com/Iamsushantgautam/WitScraper-Shopify-Product-Scraper',
        liveUrl: 'https://witscraper.vercel.app/',
      },
      {
        name: 'WitPin',
        description: 'Tab and website organizer Chrome extension.',
        githubUrl: 'https://github.com/Iamsushantgautam/WitPin--Tab-and-Website-Organizer',
        liveUrl: 'https://wittools.vercel.app/witpin',
      },
      {
        name: 'WitMedia',
        description: 'Media downloader Chrome extension.',
        githubUrl: 'https://github.com/Iamsushantgautam/Wit-Media-Downloader',
        liveUrl: 'https://witmediadownloader.vercel.app/',
      },
      {
        name: 'WitCopy',
        description: 'Extract any text Chrome extension.',
        githubUrl: 'https://github.com/Iamsushantgautam/WitCopy---Extract-Any-Text',
        liveUrl: 'https://witcopy.vercel.app/',
      },
    ],
  },
  socialLinks: [
    { key: 'portfolio', label: 'Portfolio', url: 'https://sushant.online' },
    { key: 'github', label: 'GitHub', url: 'https://github.com/iamsushantgautam' },
    { key: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/iamsushantgautam/' },
    { key: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/sushant.webdev/' },
  ],
  minDisplayNameLength: 2,
  maxDisplayNameLength: 40,
  maxEmailLength: 254,
  minPasswordLength: 8,
  minLoginPasswordLength: 6,
  maxPasswordLength: 128,
  minContactNameLength: 2,
  maxContactNameLength: 60,
  maxContactSubjectLength: 120,
  minContactMessageLength: 10,
  maxContactMessageLength: 2000,
  maxSearchLength: 100,
  maxNoteLength: 240,
  minChallengeNameLength: 2,
  maxChallengeNameLength: 100,
  maxChallengeDescriptionLength: 500,
  maxDurationDays: 3650,
  maxAmountRupees: 1_000_000_000, // ₹100 Cr safety ceiling
  maxAmountPaise: 100_000_000_000, // ₹100 Cr safety ceiling
  maxAmountInputLength: 16,
  maxBackupFileSizeBytes: 5 * 1024 * 1024, // 5 MB
} as const;

export const CURRENCY_OPTIONS: { code: CurrencyCode; label: string; symbol: string; locale: string }[] = [
  { code: 'INR', label: 'Indian Rupee (INR)', symbol: '₹', locale: 'en-IN' },
  { code: 'USD', label: 'US Dollar (USD)', symbol: '$', locale: 'en-US' },
  { code: 'EUR', label: 'Euro (EUR)', symbol: '€', locale: 'de-DE' },
  { code: 'GBP', label: 'British Pound (GBP)', symbol: '£', locale: 'en-GB' },
];

export const CHALLENGE_TYPE_META: Record<
  ChallengeType,
  { label: string; shortLabel: string; description: string }
> = {
  incremental: {
    label: 'Incremental Challenge',
    shortLabel: 'Incremental',
    description: 'Start at ₹1 on Day 1, ₹2 on Day 2, up to ₹365 on Day 365 (₹66,795 total).',
  },
  fixed: {
    label: 'Fixed Daily Challenge',
    shortLabel: 'Fixed Daily',
    description: 'Save a consistent fixed amount every single day for your chosen duration.',
  },
  reverse: {
    label: 'Reverse Challenge',
    shortLabel: 'Reverse',
    description: 'Start with the highest daily amount and decrease steadily each day.',
  },
  custom_incremental: {
    label: 'Custom Incremental',
    shortLabel: 'Custom Step',
    description: 'Define your own starting amount, daily step increment, and duration.',
  },
  goal_based: {
    label: 'Goal-Based Challenge',
    shortLabel: 'Goal-Based',
    description: 'Set a target amount and completion date to calculate the daily saving target.',
  },
  flexible: {
    label: 'Flexible Savings',
    shortLabel: 'Flexible',
    description: 'Save any amount on any day toward an optional target with zero daily pressure.',
  },
};

export const DURATION_PRESETS = [7, 30, 60, 90, 180, 365] as const;

export const FIXED_AMOUNT_PRESETS_RUPEES = [10, 50, 100, 200] as const;

export const TIMEZONE_OPTIONS = [
  'Asia/Kolkata',
  'UTC',
  'Asia/Dubai',
  'Asia/Singapore',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Australia/Sydney',
] as const;
