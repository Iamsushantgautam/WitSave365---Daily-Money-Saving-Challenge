import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { PublicRoute } from '@/routes/PublicRoute';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';

const HomePage = lazy(() => import('@/features/public/pages/HomePage').then((m) => ({ default: m.HomePage })));
const HowItWorksPage = lazy(() => import('@/features/public/pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage })));
const ChallengesInfoPage = lazy(() => import('@/features/public/pages/ChallengesInfoPage').then((m) => ({ default: m.ChallengesInfoPage })));
const CalculatorPage = lazy(() => import('@/features/public/pages/CalculatorPage').then((m) => ({ default: m.CalculatorPage })));
const AboutPage = lazy(() => import('@/features/public/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const FaqPage = lazy(() => import('@/features/public/pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const PrivacyPage = lazy(() => import('@/features/public/pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('@/features/public/pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const CookiePolicyPage = lazy(() => import('@/features/public/pages/CookiePolicyPage').then((m) => ({ default: m.CookiePolicyPage })));
const DisclaimerPage = lazy(() => import('@/features/public/pages/DisclaimerPage').then((m) => ({ default: m.DisclaimerPage })));
const ContactPage = lazy(() => import('@/features/public/pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const FounderPage = lazy(() => import('@/features/public/pages/FounderPage').then((m) => ({ default: m.FounderPage })));

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const AuthActionPage = lazy(() => import('@/features/auth/pages/AuthActionPage').then((m) => ({ default: m.AuthActionPage })));

const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const TrackerPage = lazy(() => import('@/features/savings/pages/TrackerPage').then((m) => ({ default: m.TrackerPage })));
const ChallengesPage = lazy(() => import('@/features/challenges/pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage })));
const ReportsPage = lazy(() => import('@/features/reports/pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const MilestonesPage = lazy(() => import('@/features/milestones/pages/MilestonesPage').then((m) => ({ default: m.MilestonesPage })));
const NotesPage = lazy(() => import('@/features/notes/pages/NotesPage').then((m) => ({ default: m.NotesPage })));
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));

function PageLoader({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[240px] items-center justify-center gap-2 text-[var(--color-text-muted)]">
          <Spinner size="md" />
          <span className="text-[13px]">Loading...</span>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center space-y-3">
      <h1 className="text-[24px] font-semibold text-[var(--color-text)]">Page not found</h1>
      <p className="text-[13px] text-[var(--color-text-muted)]">
        The page you requested does not exist.
      </p>
      <Link to="/" className="inline-block pt-1">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <PageLoader><HomePage /></PageLoader> },
      { path: '/how-it-works', element: <PageLoader><HowItWorksPage /></PageLoader> },
      { path: '/challenges', element: <PageLoader><ChallengesInfoPage /></PageLoader> },
      { path: '/calculator', element: <PageLoader><CalculatorPage /></PageLoader> },
      { path: '/about', element: <PageLoader><AboutPage /></PageLoader> },
      { path: '/faq', element: <PageLoader><FaqPage /></PageLoader> },
      { path: '/privacy', element: <PageLoader><PrivacyPage /></PageLoader> },
      { path: '/terms', element: <PageLoader><TermsPage /></PageLoader> },
      { path: '/cookie-policy', element: <PageLoader><CookiePolicyPage /></PageLoader> },
      { path: '/disclaimer', element: <PageLoader><DisclaimerPage /></PageLoader> },
      { path: '/contact', element: <PageLoader><ContactPage /></PageLoader> },
      { path: '/founder', element: <PageLoader><FounderPage /></PageLoader> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        element: <PublicRoute />,
        children: [
          { path: '/login', element: <PageLoader><LoginPage /></PageLoader> },
          { path: '/register', element: <PageLoader><RegisterPage /></PageLoader> },
          { path: '/forgot-password', element: <PageLoader><ForgotPasswordPage /></PageLoader> },
        ],
      },
      { path: '/reset-password', element: <PageLoader><ResetPasswordPage /></PageLoader> },
      { path: '/auth/action', element: <PageLoader><AuthActionPage /></PageLoader> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/app',
        element: <DashboardLayout />,
        children: [
          { index: true, element: <PageLoader><DashboardPage /></PageLoader> },
          { path: 'tracker', element: <PageLoader><TrackerPage /></PageLoader> },
          { path: 'challenges', element: <PageLoader><ChallengesPage /></PageLoader> },
          { path: 'reports', element: <PageLoader><ReportsPage /></PageLoader> },
          { path: 'milestones', element: <PageLoader><MilestonesPage /></PageLoader> },
          { path: 'notes', element: <PageLoader><NotesPage /></PageLoader> },
          { path: 'settings', element: <PageLoader><SettingsPage /></PageLoader> },
        ],
      },
    ],
  },
]);
