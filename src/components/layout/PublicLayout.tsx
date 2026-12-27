import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useIsStandalone } from '@/hooks/useIsStandalone';

const PUBLIC_NAV = [
  { to: '/', label: 'Home' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/challenges', label: 'Challenges' },
  { to: '/calculator', label: 'Calculator' },
  { to: '/faq', label: 'FAQ' },
] as const;

export function PublicLayout() {
  const { user, loading } = useAuth();
  const isStandalone = useIsStandalone();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const isHome = location.pathname === '/';
  const isOverlay = isHome && !isScrolled && !mobileOpen;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // When launched as an installed PWA, send authenticated users straight to the dashboard
  if (isStandalone && !loading && user && location.pathname === '/') {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--color-background)] text-[var(--color-text)]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header
        className={`safe-area-top z-30 transition-colors duration-200 ${
          isHome ? 'fixed top-0 inset-x-0' : 'sticky top-0'
        } ${
          isOverlay
            ? 'bg-transparent border-b border-transparent'
            : 'bg-[var(--color-background)] border-b border-[var(--color-border)]'
        }`}
      >
        <div className="mx-auto flex h-[var(--header-height)] max-w-[1280px] items-center justify-between gap-4 px-4 md:px-6">
          <Link to="/" onClick={() => setMobileOpen(false)}>
            <BrandMark inverted={isOverlay} />
          </Link>

          {!isStandalone && (
            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-0.5 py-1.5 text-[14px] font-medium transition-colors underline-offset-[6px] decoration-2 ${
                      isOverlay
                        ? isActive
                          ? 'text-white underline decoration-white'
                          : 'text-white/90 hover:text-white hover:underline hover:decoration-white/70'
                        : isActive
                          ? 'text-[var(--color-primary)] underline decoration-[var(--color-primary)]'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:underline hover:decoration-[var(--color-border-strong)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="hidden md:flex items-center gap-2">
            <ThemeToggle inverted={isOverlay} />
            {user ? (
              <Link to="/app">
                <Button
                  className={isOverlay ? '!bg-white !text-[#1d4ed8] hover:!bg-white/90' : ''}
                >
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button
                    variant="ghost"
                    className={isOverlay ? '!text-white hover:!bg-white/15 hover:!text-white' : ''}
                  >
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button
                    className={isOverlay ? '!bg-white !text-[#1d4ed8] hover:!bg-white/90' : ''}
                  >
                    Start Saving
                  </Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-1">
            <ThemeToggle inverted={isOverlay} />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] transition-colors cursor-pointer ${
                isOverlay
                  ? 'text-white hover:bg-white/15'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]'
              }`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 space-y-2">
            <nav className="flex flex-col space-y-1">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-1 py-2.5 text-[14px] font-medium min-h-[44px] flex items-center underline-offset-[6px] decoration-2 transition-colors ${
                      isActive
                        ? 'text-[var(--color-primary)] underline decoration-[var(--color-primary)]'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:underline hover:decoration-[var(--color-border-strong)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="pt-2 border-t border-[var(--color-border)] flex flex-col gap-2">
              {user ? (
                <Link to="/app" onClick={() => setMobileOpen(false)}>
                  <Button fullWidth>Open Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" fullWidth>Login</Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>
                    <Button fullWidth>Start Saving</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {!isStandalone && <Footer />}
    </div>
  );
}
