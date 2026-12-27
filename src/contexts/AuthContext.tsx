import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { APP_CONFIG } from '@/config/app';
import { isFirebaseConfigured } from '@/config/env';
import { firebaseAuth, initError } from '@/config/firebase';
import {
  ensureUserDocuments,
  logoutUser,
  updateAppPreferences,
} from '@/features/auth/services/authService';
import type { UserAppPreferences } from '@/types';
import { detectBrowserTimezone } from '@/utils/dates';
import { getFriendlyErrorMessage } from '@/utils/errors';

export interface AuthContextValue {
  user: User | null;
  preferences: UserAppPreferences;
  loading: boolean;
  firebaseReady: boolean;
  authError: string | null;
  refreshUser: () => Promise<void>;
  savePreferences: (
    patch: Partial<Pick<UserAppPreferences, 'currency' | 'timezone' | 'theme' | 'onboardingCompleted' | 'offlinePersistenceEnabled'>>
  ) => Promise<void>;
  signOut: () => Promise<void>;
}

const DEFAULT_PREFERENCES: UserAppPreferences = {
  currency: APP_CONFIG.defaultCurrency,
  timezone: detectBrowserTimezone(),
  theme: 'system',
  onboardingCompleted: false,
  offlinePersistenceEnabled: true,
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const firebaseReady = isFirebaseConfigured() && firebaseAuth !== null && initError === null;
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserAppPreferences>(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState<boolean>(firebaseReady);
  const [authError, setAuthError] = useState<string | null>(
    initError ? getFriendlyErrorMessage(initError) : null
  );

  useEffect(() => {
    if (!firebaseReady || !firebaseAuth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      async (firebaseUser) => {
        setAuthError(null);
        if (!firebaseUser) {
          // Clear previous session data from state immediately on sign-out
          setUser(null);
          setPreferences(DEFAULT_PREFERENCES);
          setLoading(false);
          return;
        }

        setUser(firebaseUser);
        try {
          const prefs = await ensureUserDocuments(firebaseUser);
          setPreferences(prefs);
        } catch (err) {
          setAuthError(getFriendlyErrorMessage(err));
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setAuthError(getFriendlyErrorMessage(err));
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firebaseReady]);

  const refreshUser = useCallback(async () => {
    if (!firebaseAuth?.currentUser) return;
    await firebaseAuth.currentUser.reload();
    setUser(firebaseAuth.currentUser);
  }, []);

  const savePreferences = useCallback(
    async (
      patch: Partial<
        Pick<
          UserAppPreferences,
          'currency' | 'timezone' | 'theme' | 'onboardingCompleted' | 'offlinePersistenceEnabled'
        >
      >
    ) => {
      if (!user) return;
      await updateAppPreferences(user.uid, patch);
      setPreferences((prev) => ({ ...prev, ...patch }));
    },
    [user]
  );

  const signOut = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      preferences,
      loading,
      firebaseReady,
      authError,
      refreshUser,
      savePreferences,
      signOut,
    }),
    [user, preferences, loading, firebaseReady, authError, refreshUser, savePreferences, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
