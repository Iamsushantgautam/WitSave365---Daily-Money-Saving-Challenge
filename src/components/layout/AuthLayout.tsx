import { Link, Outlet } from 'react-router-dom';
import { APP_CONFIG } from '@/config/app';
import { BrandMark } from '@/components/common/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text)]">
      <header className="flex h-[var(--header-height)] items-center justify-between px-4 md:px-6 border-b border-[var(--color-border)] bg-[var(--color-background)]">
        <Link to="/">
          <BrandMark showTagline />
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-background)] p-6">
          <Outlet />
        </div>
      </main>

      <footer className="py-4 px-4 text-center text-[12px] text-[var(--color-text-muted)] border-t border-[var(--color-border)] bg-[var(--color-background)]">
        {APP_CONFIG.name} &middot; {APP_CONFIG.brandAttribution} &middot; Designed and developed by{' '}
        {APP_CONFIG.founder.name}
      </footer>
    </div>
  );
}
