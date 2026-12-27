import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';
import { ENV, isFirebaseConfigured } from '@/config/env';

const OFFLINE_PREF_KEY = 'witsave365_disable_offline_cache';

export function getOfflineCacheDisabledPreference(): boolean {
  if (ENV.disableOfflineCache) return true;
  try {
    return window.localStorage.getItem(OFFLINE_PREF_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setOfflineCacheDisabledPreference(disabled: boolean): void {
  try {
    if (disabled) {
      window.localStorage.setItem(OFFLINE_PREF_KEY, 'true');
    } else {
      window.localStorage.removeItem(OFFLINE_PREF_KEY);
    }
  } catch {
    // Ignore storage access errors (private browsing)
  }
}

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let firestoreDb: Firestore | null = null;
let googleAuthProvider: GoogleAuthProvider | null = null;
let initError: Error | null = null;

if (isFirebaseConfigured()) {
  try {
    firebaseApp = getApps().length > 0 ? getApp() : initializeApp(ENV.firebase);
    firebaseAuth = getAuth(firebaseApp);

    const disableCache = getOfflineCacheDisabledPreference();
    try {
      firestoreDb = initializeFirestore(firebaseApp, {
        localCache: disableCache
          ? memoryLocalCache()
          : persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      });
    } catch {
      // Fallback if Firestore was already initialized during HMR
      firestoreDb = getFirestore(firebaseApp);
    }

    googleAuthProvider = new GoogleAuthProvider();
    googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
  } catch (err) {
    initError = err instanceof Error ? err : new Error('Failed to initialize Firebase.');
  }
}

export { firebaseApp, firebaseAuth, firestoreDb, googleAuthProvider, initError };

export function requireFirebaseAuth(): Auth {
  if (!firebaseAuth) {
    throw new Error(
      'APP:Firebase Authentication is not configured. Add your VITE_FIREBASE_* variables to .env.local.'
    );
  }
  return firebaseAuth;
}

export function requireFirestore(): Firestore {
  if (!firestoreDb) {
    throw new Error(
      'APP:Cloud Firestore is not configured. Add your VITE_FIREBASE_* variables to .env.local.'
    );
  }
  return firestoreDb;
}

export function requireGoogleProvider(): GoogleAuthProvider {
  if (!googleAuthProvider) {
    throw new Error(
      'APP:Google Sign-In is not configured. Add your VITE_FIREBASE_* variables to .env.local.'
    );
  }
  return googleAuthProvider;
}
