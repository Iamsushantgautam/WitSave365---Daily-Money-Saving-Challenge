import { APP_CONFIG } from '@/config/app';

const INSTALL_NOTIFIED_KEY = 'witsave365_install_notified';

function readNotifiedFlag(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(INSTALL_NOTIFIED_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeNotifiedFlag(notified: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (notified) {
      window.localStorage.setItem(INSTALL_NOTIFIED_KEY, 'true');
    } else {
      window.localStorage.removeItem(INSTALL_NOTIFIED_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function resetInstallNotificationFlag(): void {
  writeNotifiedFlag(false);
}

export async function requestNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted' || Notification.permission === 'denied') {
    return Notification.permission;
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function showInstallNotification(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (readNotifiedFlag() || Notification.permission !== 'granted') {
    return false;
  }

  const title = `${APP_CONFIG.name} installed`;
  const options: NotificationOptions = {
    body: 'Start tracking your daily savings habit anytime — even offline.',
    icon: '/web-app-manifest-192x192.png',
    badge: '/favicon-96x96.png',
    tag: 'witsave365-installed',
  };

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(title, options);
        writeNotifiedFlag(true);
        return true;
      }
    }
    new Notification(title, options);
    writeNotifiedFlag(true);
    return true;
  } catch {
    return false;
  }
}
