interface FirebaseLikeError {
  code?: string;
  message?: string;
}

function getErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as FirebaseLikeError).code ?? '');
  }
  return '';
}

/**
 * Translate Firebase Auth, Firestore, and generic errors into clear, user-friendly messages.
 * Never exposes raw internal stack traces or backend details.
 */
export function getFriendlyErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const code = getErrorCode(err);

  switch (code) {
    // Authentication errors
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact support if this is unexpected.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email address. Try signing in instead.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 8 characters recommended).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network connection error. Please check your internet connection and retry.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing authentication.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups or try again.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled. Please try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method. Sign in with your original method first.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign in again before making this change.';
    case 'auth/expired-action-code':
      return 'This link has expired. Please request a new email link.';
    case 'auth/invalid-action-code':
      return 'This link is invalid or has already been used. Please request a new one.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in the Firebase console yet.';

    // Firestore errors
    case 'permission-denied':
      return 'Permission denied by Firestore Security Rules. Publish firestore.rules in Firebase Console (witlab-innovation) and retry.';
    case 'unavailable':
      return 'Cloud sync is temporarily unavailable. Your connection may be offline.';
    case 'resource-exhausted':
      return 'Cloud usage limit reached temporarily. Please try again later or export a JSON backup.';
    case 'deadline-exceeded':
      return 'The request timed out. Please check your connection and retry.';
    case 'not-found':
      return 'The requested record could not be found.';
    case 'already-exists':
      return 'This record already exists.';
    case 'failed-precondition':
      return 'Unable to complete this operation right now. Please refresh and try again.';
    case 'unauthenticated':
      return 'Your session has expired. Please sign in again.';
    case 'quota-exceeded':
      return 'Free cloud quota reached temporarily. Please export a JSON backup and retry later.';
    default:
      if (err instanceof Error && err.message.startsWith('APP:')) {
        return err.message.slice(4).trim();
      }
      return fallback;
  }
}

export function isNetworkError(err: unknown): boolean {
  const code = getErrorCode(err);
  return code === 'auth/network-request-failed' || code === 'unavailable' || code === 'deadline-exceeded';
}

export function isQuotaError(err: unknown): boolean {
  const code = getErrorCode(err);
  return code === 'resource-exhausted' || code === 'quota-exceeded';
}
