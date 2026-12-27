# WitSave365

**Save Daily. Grow Yearly.**  
A product of [Wit Tools](https://wittools.vercel.app) — built and maintained by **Sushant Kumar Gautam**.

> **Important:** WitSave365 is strictly a personal savings tracking tool. It does not collect, transfer, invest, or hold real money, and it never asks for bank logins, card numbers, or UPI PINs.

- **Live URL :** `https://witsave365.vercel.app`
- **Support Email:** `Sushantgautam@zohomail.in`
- **Parent Brand:** Wit Tools (`https://wittools.vercel.app`)

---

## Features

- **Challenge Modes:** Classic 365-Day Incremental (`₹1 → ₹365 = ₹66,795`), Fixed Daily, Reverse, Custom Incremental, Goal-Based, and Flexible Savings.
- **Exact Currency Math:** All monetary values use integer minor units (paise) to avoid floating-point rounding errors.
- **Interactive Tracker & Grid:** Responsive 365-day grid and filterable list view with completed, partial, extra-saved, missed, and pending states.
- **Dashboard & Mobile PWA:** Dedicated desktop dashboard plus a native-style mobile/standalone PWA dashboard with bottom navigation and a Quick Saving bottom sheet.
- **Reports & Milestones:** Dynamic streaks, milestones, monthly/yearly charts (Recharts), CSV, Excel (`.xlsx`), JSON backup/import (Zod-validated), and printable PDF reports.
- **Authentication:** Firebase Email/Password & Google Sign-In, remember-me persistence, custom password reset pages (`/forgot-password`, `/reset-password`, `/auth/action`), and account cleanup.
- **Public Pages:** Landing page with transparent header and 3D hero graphic, How It Works, Savings Challenges, Interactive Calculator, FAQ, About, Founder (including Wit Tools Chrome extensions), Contact (Web3Forms API), Privacy Policy, Terms of Service, Cookie Policy, and Disclaimer.
- **Design System:** Single CSS token file (`src/styles/globals.css`), blue brand palette with light/dark themes, unified `8px` corners, **Libre Baskerville** headings + **Inter** body typography, and reduced-motion-safe scroll animations.

---

## Technology Stack

- **Frontend:** React 19, Vite 8, TypeScript, React Router DOM, Tailwind CSS v4
- **UI & Charts:** Lucide React, Recharts, Sonner
- **Forms & Validation:** React Hook Form, Zod
- **Backend (Spark Free Plan):** Firebase JavaScript SDK (Authentication + Cloud Firestore)
- **Contact Form:** Web3Forms API (`https://api.web3forms.com/submit`)
- **Utilities:** `date-fns`, SheetJS (`xlsx`, lazy-loaded on export)
- **PWA:** `vite-plugin-pwa` (Workbox service worker, static app-shell caching only)
- **Hosting:** Firebase Hosting (`witsave` site) and/or Vercel (`vercel.json`)
- **Testing:** Vitest, React Testing Library, jsdom

---

## Folder Structure

```text
src/
├── app/            # App, AppProviders, ErrorBoundary, PwaPrompt, lazy router
├── assets/images/  # Optimized WebP/JPG/PNG hero, editorial, and extension assets
├── components/
│   ├── common/     # BrandMark, EmptyState, ErrorState, Reveal, SocialLinks, StatusLabel, SyncStatus, ThemeToggle
│   ├── layout/     # PublicLayout, AuthLayout, DashboardLayout, Header, Sidebar, MobileNavigation, Footer
│   └── ui/         # Button, Input, Select (portaled), Checkbox, Dialog, Dropdown, Tabs, ProgressBar, Spinner, Skeleton
├── config/         # app.ts, env.ts, firebase.ts
├── contexts/       # AuthContext, ThemeContext
├── features/
│   ├── auth/       # Login, Register, ForgotPassword, ResetPassword, AuthAction, authService
│   ├── challenges/ # ChallengeFormDialog, ChallengesPage, WorkspaceContext, challengeService
│   ├── dashboard/  # DashboardPage, MobileDashboard, MonthlySavingsChart
│   ├── milestones/ # MilestonesPage
│   ├── public/     # HomePage, HeroSection, PublicPageShell, LegalLayout, SavingsCalculator, info & policy pages
│   ├── reports/    # ReportsPage (analytics & exports)
│   ├── savings/    # TrackerPage, ChallengeGrid, SavingEntryDialog, QuickSavingSheet, savingsService
│   └── settings/   # SettingsPage (profile, theme, JSON backup/import, account deletion)
├── hooks/          # useAuth, useTheme, useOnlineStatus, useMediaQuery, useIsStandalone, usePwaInstall
├── lib/
│   ├── export/     # CSV, Excel, JSON, print helpers
│   ├── firebase/   # Namespaced paths, validators, localStorage migration
│   └── validation/ # Zod backup schema
├── routes/         # ProtectedRoute, PublicRoute
├── styles/         # globals.css (single source of truth for design tokens & theme)
├── types/          # Shared TypeScript interfaces
└── utils/          # currency (paise), dates, savings, calculations, errors, seo
```

---

## Local Installation

```bash
npm install
cp .env.example .env.local
```

Then fill in your values in `.env.local` (this file is gitignored and must **never** be committed).

### Environment Variables

| Variable | Required | Where to find it |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Yes | Firebase Console → Project Settings → General → Your apps → WitSave365 |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Firebase Console → Project Settings |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Firebase Console → Project Settings |
| `VITE_FIREBASE_STORAGE_BUCKET` | Yes | Firebase Console → Project Settings |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Yes | Firebase Console → Project Settings |
| `VITE_FIREBASE_APP_ID` | Yes | Firebase Console → Project Settings |
| `VITE_FIREBASE_MEASUREMENT_ID` | Optional | Firebase Console → Project Settings |
| `VITE_WEB3FORMS_ACCESS_KEY` | Optional | Public form access key from [web3forms.com](https://web3forms.com) (powers `/contact`) |
| `VITE_FOUNDER_API_URL` | Optional | Public founder profile JSON API endpoint (powers `/founder` dynamically) |
| `VITE_DISABLE_OFFLINE_CACHE` | Optional | Set `true` to disable persistent Firestore caching on shared computers |
| `VITE_APP_URL` | Optional | Canonical public site URL for SEO metadata |

> **Security note on `VITE_*` variables:** Vite bundles `VITE_*` values into client-side JavaScript so Firebase and Web3Forms can run directly from the browser. They are **not** private server secrets. Never put Firebase Admin SDK JSON keys, private tokens, or SMTP passwords in `.env.local` or frontend code. Real protection comes from `.gitignore`, `firestore.rules`, Firebase Authorized Domains, Google Cloud API key HTTP-referrer restrictions, and Web3Forms domain rules.

---

## Protecting Your Keys Before Pushing to Git

`.gitignore` blocks `.env`, `.env.*` (except `.env.example`), `*.local`, `*.pem`/`*.key`, service-account JSONs (`*firebase-adminsdk*.json`, `serviceAccount*.json`), `dist/`, `dev-dist/`, `.firebase/`, `.vercel/`, and backup files.

Before every push:

```bash
git status
```

Confirm `.env.local` does **not** appear in the output. If you ever accidentally committed a secret key, revoke/rotate it immediately in Google Cloud / Firebase Console or Web3Forms, remove it from git tracking (`git rm --cached .env.local`), and rewrite history if pushed publicly.

---

## Development & Verification Commands

```bash
npm run dev        # Start local Vite dev server
npm run typecheck  # TypeScript check (tsc --noEmit)
npm run lint       # Lint with oxlint
npm run test:run   # Run Vitest unit tests
npm run build      # Production build (outputs dist/ + PWA service worker)
npm run preview    # Preview production build locally
```

---

## Firebase Setup (Manual Steps)

1. **Project:** Open **WitLab Innovation** (`witlab-innovation`) in Firebase Console — **Spark Free Plan only** (no billing required).
2. **Authentication:** Enable **Email/Password** and **Google** sign-in providers. Add `localhost`, `witsave365.vercel.app`, and `witsave365.web.app` under **Authentication → Settings → Authorized domains**.
3. **Cloud Firestore:** Create the default database in production mode.
4. **Deploy Security Rules & Indexes:**
   ```bash
   npx firebase-tools deploy --only firestore:rules,firestore:indexes
   ```
5. **Custom Password Reset Action URL (Optional):** In Firebase Console → Authentication → Templates → Password Reset, request/configure Action URL `https://witsave365.web.app/auth/action` so reset links open directly on WitSave365. *(Note: On restricted/Identity Platform projects where the Console blocks editing Action URL, contact Firebase Support or use a server-side `generatePasswordResetLink()` endpoint.)*

### Firestore Database Structure

```text
witsave365/
  users/
    accounts/
      {uid}/
        challenges/
          {challengeId}/
            savings/
              {dayId}         # Deterministic ID: day-0001 .. day-3650
        settings/
          preferences
```

- Only recorded savings days are persisted (never 365 empty documents).
- Monetary amounts are stored as integer paise and validated in both `src/lib/firebase/validation.ts` and `firestore.rules`.
- Real-time listeners scope strictly to the active user/challenge and clean up on unmount.
- No Cloud Functions, Cloud Storage, paid services, or background polling are used.

---

## Deployment

### Option A: Firebase Hosting (`witsave365` site)

`firebase.json` is configured for site `witsave365` with SPA rewrites and `no-cache` headers on `/sw.js` and `/manifest.webmanifest`:

```bash
npm run build
npx firebase-tools deploy --only hosting:witsave365
```

### Option B: Vercel

1. Import this repository into Vercel (Vite preset, build command `npm run build`, output directory `dist`).
2. Add the environment variables from `.env.example` inside **Vercel Project Settings → Environment Variables**.
3. `vercel.json` handles SPA routing fallback and cache/security headers.
4. Add your production Vercel domain to **Firebase Authentication → Authorized domains**.

---

## Data Backup & Recovery

- **Export:** CSV, Excel (`.xlsx`, loaded on demand), Printable PDF, and full JSON backup from **Settings** or **Reports**.
- **Import:** Upload a WitSave365 JSON backup in **Settings** (Zod-validated with preview before writing; duplicate challenges are skipped).
- **Account Deletion:** Deletes all WitSave365 Firestore records recursively before removing the Firebase Authentication account.

---

## License & Attribution

&copy; 2026 **WitSave365** — A product of [Wit Tools](https://wittools.vercel.app).  
Designed and developed by [Sushant Kumar Gautam](https://sushant.online).
