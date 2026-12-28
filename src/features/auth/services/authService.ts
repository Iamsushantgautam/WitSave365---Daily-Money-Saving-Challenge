import {
  applyActionCode,
  browserLocalPersistence,
  browserSessionPersistence,
  checkActionCode,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithPopup,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updatePassword,
  updateProfile,
  verifyPasswordResetCode,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { APP_CONFIG } from '@/config/app';
import {
  requireFirebaseAuth,
  requireFirestore,
  requireGoogleProvider,
} from '@/config/firebase';
import { firestorePaths } from '@/lib/firebase/paths';
import type { UserAppPreferences } from '@/types';
import { detectBrowserTimezone } from '@/utils/dates';

/**
 * Automatically create or refresh the user's account profile doc
 * (`witsave365/users/accounts/{uid}`) and settings doc
 * (`witsave365/users/accounts/{uid}/settings/preferences`).
 */
export async function ensureUserDocuments(user: User): Promise<UserAppPreferences> {
  const db = requireFirestore();
  const accountRef = doc(db, firestorePaths.account(user.uid));
  const prefsRef = doc(db, firestorePaths.preferences(user.uid));

  const [accountSnap, prefsSnap] = await Promise.all([getDoc(accountRef), getDoc(prefsRef)]);

  if (!accountSnap.exists()) {
    await setDoc(accountRef, {
      uid: user.uid,
      displayName: user.displayName ?? null,
      email: user.email ?? null,
      photoURL: user.photoURL ?? null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    await updateDoc(accountRef, {
      displayName: user.displayName ?? accountSnap.data()?.displayName ?? null,
      email: user.email ?? accountSnap.data()?.email ?? null,
      photoURL: user.photoURL ?? accountSnap.data()?.photoURL ?? null,
      updatedAt: serverTimestamp(),
    });
  }

  if (!prefsSnap.exists()) {
    const defaults: UserAppPreferences = {
      currency: APP_CONFIG.defaultCurrency,
      timezone: detectBrowserTimezone(),
      theme: 'system',
      onboardingCompleted: false,
      offlinePersistenceEnabled: true,
    };
    await setDoc(prefsRef, {
      ...defaults,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return defaults;
  }

  const data = prefsSnap.data() as Partial<UserAppPreferences>;
  return {
    currency: data.currency ?? APP_CONFIG.defaultCurrency,
    timezone: data.timezone ?? detectBrowserTimezone(),
    theme: data.theme ?? 'system',
    onboardingCompleted: Boolean(data.onboardingCompleted),
    offlinePersistenceEnabled: data.offlinePersistenceEnabled ?? true,
  };
}

export async function registerWithEmail(params: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  const auth = requireFirebaseAuth();
  await setPersistence(auth, browserLocalPersistence);
  const credential = await createUserWithEmailAndPassword(
    auth,
    params.email.trim(),
    params.password
  );
  await updateProfile(credential.user, { displayName: params.name.trim() });
  await ensureUserDocuments(credential.user);
  return credential.user;
}

export async function loginWithEmail(params: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<User> {
  const auth = requireFirebaseAuth();
  await setPersistence(
    auth,
    params.rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  const credential = await signInWithEmailAndPassword(
    auth,
    params.email.trim(),
    params.password
  );
  await ensureUserDocuments(credential.user);
  return credential.user;
}

export async function loginWithGoogle(rememberMe = true): Promise<User | null> {
  const auth = requireFirebaseAuth();
  const provider = requireGoogleProvider();
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );

  try {
    const credential = await signInWithPopup(auth, provider);
    await ensureUserDocuments(credential.user);
    return credential.user;
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';
    if (code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function linkGoogleProvider(user: User): Promise<void> {
  const provider = requireGoogleProvider();
  await linkWithPopup(user, provider);
}

export async function logoutUser(): Promise<void> {
  const auth = requireFirebaseAuth();
  await signOut(auth);
}

export async function requestPasswordReset(email: string): Promise<void> {
  const auth = requireFirebaseAuth();
  await sendPasswordResetEmail(auth, email.trim(), {
    url: APP_CONFIG.authContinueUrl,
    handleCodeInApp: false,
  });
}

export async function verifyUserPasswordResetCode(oobCode: string): Promise<string> {
  const auth = requireFirebaseAuth();
  return verifyPasswordResetCode(auth, oobCode);
}

export async function confirmUserPasswordReset(oobCode: string, newPassword: string): Promise<void> {
  const auth = requireFirebaseAuth();
  await confirmPasswordReset(auth, oobCode, newPassword);
}

export async function applyUserActionCode(oobCode: string): Promise<void> {
  const auth = requireFirebaseAuth();
  await applyActionCode(auth, oobCode);
}

export async function checkUserActionCode(oobCode: string) {
  const auth = requireFirebaseAuth();
  return checkActionCode(auth, oobCode);
}

export async function updateUserDisplayName(user: User, displayName: string): Promise<void> {
  const trimmed = displayName.trim();
  if (trimmed.length < APP_CONFIG.minDisplayNameLength) {
    throw new Error(
      `APP:Display name must be at least ${APP_CONFIG.minDisplayNameLength} characters.`
    );
  }
  if (trimmed.length > APP_CONFIG.maxDisplayNameLength) {
    throw new Error(
      `APP:Display name must be ${APP_CONFIG.maxDisplayNameLength} characters or fewer.`
    );
  }
  await updateProfile(user, { displayName: trimmed });
  const db = requireFirestore();
  await updateDoc(doc(db, firestorePaths.account(user.uid)), {
    displayName: trimmed,
    updatedAt: serverTimestamp(),
  });
}

export async function changeUserPassword(
  user: User,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (!user.email) {
    throw new Error('APP:No email address is linked to this account.');
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function reauthenticateUser(
  user: User,
  password?: string
): Promise<void> {
  const hasPassword = user.providerData.some((p) => p.providerId === 'password');
  const hasGoogle = user.providerData.some((p) => p.providerId === 'google.com');

  if (hasPassword && password && user.email) {
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
    return;
  }

  if (hasGoogle) {
    const provider = new GoogleAuthProvider();
    await reauthenticateWithPopup(user, provider);
    return;
  }

  throw new Error('APP:Please confirm your credentials to continue.');
}

export async function deleteAccountDoc(uid: string): Promise<void> {
  const db = requireFirestore();
  await deleteDoc(doc(db, firestorePaths.account(uid)));
}

export async function deleteFirebaseAccount(user: User): Promise<void> {
  await deleteUser(user);
}

export async function updateAppPreferences(
  uid: string,
  patch: Partial<
    Pick<
      UserAppPreferences,
      'currency' | 'timezone' | 'theme' | 'onboardingCompleted' | 'offlinePersistenceEnabled'
    >
  >
): Promise<void> {
  const db = requireFirestore();
  const ref = doc(db, firestorePaths.preferences(uid));
  await updateDoc(ref, {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}
