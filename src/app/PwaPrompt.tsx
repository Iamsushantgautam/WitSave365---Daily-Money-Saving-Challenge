import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Download, RefreshCw, Share, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { usePwaInstall } from '@/hooks/usePwaInstall';

const IOS_DISMISS_KEY = 'witsave365_ios_install_dismissed';
const AUTO_DISMISS_MS = 6000;

export function PwaPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  const { canInstall, isInstalled, isIosSafari, promptInstall } = usePwaInstall();
  const [dismissedInstall, setDismissedInstall] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dismissedIos, setDismissedIos] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(IOS_DISMISS_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const showInstallBanner = !needRefresh && !isInstalled && canInstall && !dismissedInstall;
  const showIosBanner =
    !needRefresh && !isInstalled && !canInstall && isIosSafari && !dismissedIos;

  useEffect(() => {
    if ((!showInstallBanner && !showIosBanner) || paused) return;
    const timer = window.setTimeout(() => {
      if (showInstallBanner) {
        setDismissedInstall(true);
      } else if (showIosBanner) {
        setDismissedIos(true);
        try {
          window.localStorage.setItem(IOS_DISMISS_KEY, 'true');
        } catch {
          // Ignore storage error
        }
      }
    }, AUTO_DISMISS_MS);

    return () => window.clearTimeout(timer);
  }, [showInstallBanner, showIosBanner, paused]);

  if (needRefresh) {
    return (
      <div
        role="status"
        className="no-print fixed bottom-[calc(var(--mobile-nav-height)+12px)] md:bottom-4 right-4 z-50 flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-2.5 text-[13px] text-[var(--color-text)]"
      >
        <RefreshCw className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
        <span>New version available</span>
        <Button onClick={() => updateServiceWorker(true)}>
          Update
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setNeedRefresh(false)}
          aria-label="Dismiss update notification"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  if (showInstallBanner) {
    return (
      <div
        role="status"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="no-print fixed bottom-[calc(var(--mobile-nav-height)+12px)] md:bottom-4 right-4 left-4 sm:left-auto z-50 flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-2.5 text-[13px] text-[var(--color-text)]"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Download className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
          <span className="truncate font-medium">Install WitSave365 app</span>
        </span>
        <span className="inline-flex items-center gap-1 shrink-0">
          <Button onClick={() => void promptInstall()}>
            Install
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDismissedInstall(true)}
            aria-label="Dismiss install prompt"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </span>
      </div>
    );
  }

  if (showIosBanner) {
    return (
      <div
        role="status"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="no-print fixed bottom-[calc(var(--mobile-nav-height)+12px)] md:bottom-4 right-4 left-4 sm:left-auto z-50 flex items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-2.5 text-[13px] text-[var(--color-text)] max-w-sm"
      >
        <span className="inline-flex items-start gap-2">
          <Share className="h-4 w-4 text-[var(--color-primary)] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Install WitSave365: tap <strong>Share</strong>, then{' '}
            <strong>Add to Home Screen</strong>.
          </span>
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setDismissedIos(true);
            try {
              window.localStorage.setItem(IOS_DISMISS_KEY, 'true');
            } catch {
              // Ignore storage error
            }
          }}
          aria-label="Dismiss iOS install tip"
          className="shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return null;
}
