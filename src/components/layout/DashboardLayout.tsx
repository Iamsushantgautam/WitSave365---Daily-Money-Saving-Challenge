import { useCallback, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import { toast } from 'sonner';
import { Header } from '@/components/layout/Header';
import { Sidebar, DASHBOARD_NAV_ITEMS } from '@/components/layout/Sidebar';
import { MobileNavigation } from '@/components/layout/MobileNavigation';
import { BrandMark } from '@/components/common/BrandMark';
import { SyncStatus } from '@/components/common/SyncStatus';
import { WorkspaceProvider } from '@/features/challenges/context/WorkspaceContext';
import { useWorkspace } from '@/features/challenges/hooks/useWorkspace';
import { QuickSavingSheet } from '@/features/savings/components/QuickSavingSheet';
import { LocalMigrationBanner } from '@/features/settings/components/LocalMigrationBanner';
import { useAuth } from '@/hooks/useAuth';
import type { ComputedDayItem } from '@/types';

export interface DashboardOutletContext {
  openMobileMenu: () => void;
  openQuickSaving: (day?: ComputedDayItem) => void;
}

function DashboardShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    activeChallenge,
    days,
    summary,
    syncState,
    retrySync,
    recordSaving,
    clearSaving,
  } = useWorkspace();
  const { preferences, signOut } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSheetDay, setQuickSheetDay] = useState<ComputedDayItem | null>(null);

  const isDashboardHome = location.pathname === '/app' || location.pathname === '/app/';

  const openQuickSaving = useCallback(
    (day?: ComputedDayItem) => {
      if (!activeChallenge || !summary) {
        toast.info('Create a savings challenge first to record deposits.');
        navigate('/app/challenges');
        return;
      }
      const target =
        day ??
        summary.todayItem ??
        days.find((d) => d.status === 'pending' || d.status === 'missed') ??
        days[0] ??
        null;
      if (target) setQuickSheetDay(target);
    },
    [activeChallenge, summary, days, navigate]
  );

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Signed out safely.');
    } catch {
      toast.error('Could not sign out. Please try again.');
    }
  };

  return (
    <div className="min-h-[100dvh] flex bg-[var(--color-background)] text-[var(--color-text)]">
      <a href="#dashboard-main" className="skip-link">
        Skip to content
      </a>

      <Sidebar collapsed={sidebarCollapsed} />

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[var(--color-overlay)]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="safe-area-top safe-area-bottom relative z-10 flex w-[268px] max-w-[82vw] flex-col bg-[var(--color-background)] border-r border-[var(--color-border)] h-full">
            <div className="flex h-[var(--header-height)] items-center justify-between border-b border-[var(--color-border)] px-4">
              <BrandMark showTagline />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
              >
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {DASHBOARD_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 min-h-[44px] rounded-[var(--radius-md)] px-3 text-[14px] font-medium ${
                        isActive
                          ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                          : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]'
                      }`
                    }
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="border-t border-[var(--color-border)] p-2">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 min-h-[44px] rounded-[var(--radius-md)] px-3 text-[14px] font-medium text-[var(--color-danger)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
              >
                <LogOut className="h-[18px] w-[18px]" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* On mobile /app home, MobileDashboard provides its own native blue header */}
        <div className={isDashboardHome ? 'hidden md:block' : 'safe-area-top'}>
          <Header
            syncState={syncState}
            onRetrySync={retrySync}
            sidebarCollapsed={sidebarCollapsed}
            onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />
        </div>

        {/* Mobile-only sync bar on non-home routes */}
        {!isDashboardHome && syncState !== 'idle' && syncState !== 'saved' && (
          <div className="no-print sm:hidden border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-1.5 flex items-center justify-between">
            <SyncStatus state={syncState} onRetry={retrySync} />
          </div>
        )}

        <LocalMigrationBanner />

        <main
          id="dashboard-main"
          className="print-full-width flex-1 w-full min-w-0 pb-[calc(var(--mobile-nav-height)+env(safe-area-inset-bottom,0px)+28px)] md:pb-6"
        >
          <div className={isDashboardHome ? 'md:p-[var(--page-padding)]' : 'app-page-container'}>
            <Outlet
              context={
                {
                  openMobileMenu: () => setMobileMenuOpen(true),
                  openQuickSaving,
                } satisfies DashboardOutletContext
              }
            />
          </div>
        </main>
      </div>

      <MobileNavigation onQuickAdd={() => openQuickSaving()} />

      <QuickSavingSheet
        open={Boolean(quickSheetDay)}
        onClose={() => setQuickSheetDay(null)}
        day={quickSheetDay}
        currency={preferences.currency}
        isFlexible={activeChallenge?.type === 'flexible'}
        onSave={recordSaving}
        onUndo={clearSaving}
      />
    </div>
  );
}

export function DashboardLayout() {
  return (
    <WorkspaceProvider>
      <DashboardShell />
    </WorkspaceProvider>
  );
}
