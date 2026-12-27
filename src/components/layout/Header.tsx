import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { SyncStatus } from '@/components/common/SyncStatus';
import { useAuth } from '@/hooks/useAuth';
import type { SyncState } from '@/types';

export interface HeaderProps {
  syncState?: SyncState;
  onRetrySync?: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenMobileMenu?: () => void;
}

export function Header({
  syncState = 'idle',
  onRetrySync,
  sidebarCollapsed = false,
  onToggleSidebar,
  onOpenMobileMenu,
}: HeaderProps) {
  const { user } = useAuth();
  const initials = (user?.displayName || user?.email || 'U')
    .trim()
    .slice(0, 1)
    .toUpperCase();

  return (
    <header className="no-print sticky top-0 z-30 flex h-[var(--header-height)] w-full items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-background)] px-3 sm:px-4 md:px-5">
      <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex md:hidden h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        )}
        <Link to="/app" className="md:hidden min-w-0 overflow-hidden">
          <BrandMark />
        </Link>
        <span className="hidden md:inline-flex text-[14px] text-[var(--color-text-muted)] truncate">
          Save Daily. Grow Yearly.
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Inline sync indicator on tablet/desktop; shown in a clean sub-bar on mobile to avoid overlapping the brand */}
        <div className="hidden sm:inline-flex">
          <SyncStatus state={syncState} onRetry={onRetrySync} />
        </div>
        <ThemeToggle />
        <Link
          to="/app/settings"
          aria-label="Profile and settings"
          className="inline-flex items-center gap-2 rounded-[var(--radius-md)] px-1 py-1 hover:bg-[var(--color-surface-hover)] transition-colors"
        >
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="h-8 w-8 rounded-full object-cover border border-[var(--color-border)]"
            />
          ) : (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[14px] font-semibold text-[var(--color-primary)]">
              {initials}
            </span>
          )}
          <span className="hidden sm:inline text-[14px] font-medium text-[var(--color-text)] max-w-[160px] truncate">
            {user?.displayName || user?.email || 'Account'}
          </span>
        </Link>
      </div>
    </header>
  );
}
