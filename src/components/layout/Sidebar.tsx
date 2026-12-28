import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  CalendarDays,
  Flag,
  LayoutDashboard,
  LogOut,
  Settings,
  StickyNote,
  Target,
} from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const DASHBOARD_NAV_ITEMS = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/tracker', label: 'Daily Tracker', icon: CalendarDays, end: false },
  { to: '/app/challenges', label: 'Challenges', icon: Target, end: false },
  { to: '/app/reports', label: 'Reports', icon: BarChart3, end: false },
  { to: '/app/milestones', label: 'Milestones', icon: Flag, end: false },
  { to: '/app/notes', label: 'Sticky Notes', icon: StickyNote, end: false },
  { to: '/app/settings', label: 'Settings', icon: Settings, end: false },
] as const;

export interface SidebarProps {
  collapsed?: boolean;
}

export function Sidebar({ collapsed = false }: SidebarProps) {
  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Signed out safely.');
    } catch {
      toast.error('Could not sign out. Please try again.');
    }
  };

  return (
    <aside
      aria-label="Primary"
      className={`no-print hidden md:flex flex-col shrink-0 border-r border-[var(--color-border)] bg-[var(--color-background)] transition-[width] duration-[var(--transition-normal)] sticky top-0 h-screen ${
        collapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]'
      }`}
    >
      <div className="flex h-[var(--header-height)] items-center border-b border-[var(--color-border)] px-4">
        <NavLink to="/app" className="overflow-hidden">
          <BrandMark compact={collapsed} showTagline={!collapsed} />
        </NavLink>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        {DASHBOARD_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-2.5 h-10 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium transition-colors duration-[var(--transition-fast)] ${
                  collapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[var(--color-border)] p-2">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? 'Sign out' : undefined}
          className={`flex w-full items-center gap-2.5 h-10 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-danger)] transition-colors cursor-pointer ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}
