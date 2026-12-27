import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  CalendarDays,
  Home,
  Plus,
  User,
} from 'lucide-react';

export interface MobileNavigationProps {
  onQuickAdd: () => void;
}

export function MobileNavigation({ onQuickAdd }: MobileNavigationProps) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[48px] px-1 text-[11px] font-medium transition-colors duration-[180ms] ${
      isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print mobile-nav-shell fixed bottom-0 left-0 right-0 z-30 md:hidden border-t border-[var(--color-border)] bg-[var(--color-background)]"
    >
      <div className="grid grid-cols-5 h-[var(--mobile-nav-height)] items-center px-1">
        <NavLink to="/app" end className={linkClass}>
          <Home className="h-[20px] w-[20px]" strokeWidth={1.9} aria-hidden="true" />
          <span>Home</span>
        </NavLink>

        <NavLink to="/app/tracker" className={linkClass}>
          <CalendarDays className="h-[20px] w-[20px]" strokeWidth={1.9} aria-hidden="true" />
          <span>Tracker</span>
        </NavLink>

        {/* Raised center Quick Saving action */}
        <div className="flex flex-col items-center justify-center relative">
          <button
            type="button"
            onClick={onQuickAdd}
            aria-label="Quick Saving"
            className="mobile-quick-fab -mt-6 inline-flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-4 border-[var(--color-background)] active:scale-95 transition-transform duration-[150ms] cursor-pointer"
          >
            <Plus className="h-6 w-6" strokeWidth={2.4} aria-hidden="true" />
          </button>
          <span className="mt-0.5 text-[10px] font-medium text-[var(--color-text-muted)] leading-none">
            Save
          </span>
        </div>

        <NavLink to="/app/reports" className={linkClass}>
          <BarChart3 className="h-[20px] w-[20px]" strokeWidth={1.9} aria-hidden="true" />
          <span>Analytics</span>
        </NavLink>

        <NavLink to="/app/settings" className={linkClass}>
          <User className="h-[20px] w-[20px]" strokeWidth={1.9} aria-hidden="true" />
          <span>Profile</span>
        </NavLink>
      </div>
    </nav>
  );
}
