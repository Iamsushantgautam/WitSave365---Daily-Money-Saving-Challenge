import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { APP_CONFIG } from '@/config/app';
import {
  requestNotificationPermission,
  resetInstallNotificationFlag,
  showInstallNotification,
} from '@/utils/notifications';

const INSTALLED_KEY = 'witsave365_pwa_installed';
let installToastShown = false;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface RelatedApp {
  platform?: string;
  url?: string;
  id?: string;
}

// Keep a module-level reference so navigating across routes never drops the event
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

function readInstalledFlag(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(INSTALLED_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeInstalledFlag(installed: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (installed) {
      window.localStorage.setItem(INSTALLED_KEY, 'true');
    } else {
      window.localStorage.removeItem(INSTALLED_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    nav.standalone === true
  );
}

function detectInstalled(): boolean {
  const standalone = detectStandalone();
  if (standalone) {
    writeInstalledFlag(true);
    return true;
  }
  return readInstalledFlag();
}

function announceInstalled() {
  if (!installToastShown) {
    installToastShown = true;
    toast.success(`${APP_CONFIG.name} installed successfully.`);
  }
  void showInstallNotification();
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    installToastShown = false;
    writeInstalledFlag(false);
    resetInstallNotificationFlag();
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    writeInstalledFlag(true);
    notify();
    announceInstalled();
  });
}

function detectIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isWebKit = /WebKit/.test(ua);
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isWebKit && !isOtherBrowser;
}

export function usePwaInstall() {
  const [canInstall, setCanInstall] = useState<boolean>(() => Boolean(deferredPrompt));
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectInstalled());
  const isIosSafari = detectIosSafari();

  useEffect(() => {
    const sync = () => {
      setIsInstalled(detectInstalled());
      setCanInstall(Boolean(deferredPrompt));
    };
    listeners.add(sync);

    const media = window.matchMedia('(display-mode: standalone)');
    const minimalMedia = window.matchMedia('(display-mode: minimal-ui)');
    const wcoMedia = window.matchMedia('(display-mode: window-controls-overlay)');
    media.addEventListener('change', sync);
    minimalMedia.addEventListener('change', sync);
    wcoMedia.addEventListener('change', sync);

    // Check browser-reported installed apps where supported
    const nav = window.navigator as Navigator & {
      getInstalledRelatedApps?: () => Promise<RelatedApp[]>;
    };
    if (typeof nav.getInstalledRelatedApps === 'function') {
      nav
        .getInstalledRelatedApps()
        .then((apps) => {
          if (Array.isArray(apps) && apps.length > 0) {
            deferredPrompt = null;
            writeInstalledFlag(true);
            setIsInstalled(true);
            setCanInstall(false);
          }
        })
        .catch(() => {
          // Ignore unsupported/permission errors
        });
    }

    return () => {
      listeners.delete(sync);
      media.removeEventListener('change', sync);
      minimalMedia.removeEventListener('change', sync);
      wcoMedia.removeEventListener('change', sync);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    const event = deferredPrompt;
    await event.prompt();
    const { outcome } = await event.userChoice;
    deferredPrompt = null;
    if (outcome === 'accepted') {
      writeInstalledFlag(true);
      notify();
      const permission = await requestNotificationPermission();
      if (permission === 'granted') {
        await showInstallNotification();
      }
      announceInstalled();
      return outcome;
    }
    notify();
    return outcome;
  }, []);

  return { canInstall, isInstalled, isIosSafari, promptInstall };
}
