import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { FirebaseSetupNotice } from '@/components/common/FirebaseSetupNotice';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import {
  applyUserActionCode,
  checkUserActionCode,
} from '@/features/auth/services/authService';
import { useAuth } from '@/hooks/useAuth';
import { getFriendlyErrorMessage } from '@/utils/errors';
import { usePageMeta } from '@/utils/seo';

type ActionStatus = 'loading' | 'success' | 'error';

/**
 * Custom Firebase Authentication action handler mounted at:
 *   https://witsave365.web.app/auth/action
 *
 * Handles:
 *   - resetPassword        (delegates to custom ResetPasswordPage)
 *   - verifyEmail          (applies action code via applyActionCode)
 *   - recoverEmail         (restores previous email via checkActionCode + applyActionCode)
 *   - verifyAndChangeEmail (applies email change via applyActionCode)
 *
 * Security:
 *   - Never logs or persists oobCode or passwords
 *   - Strips sensitive query parameters once processed
 *   - Never redirects to untrusted external URLs
 */
export function AuthActionPage() {
  usePageMeta({ title: 'Account Action — WitSave365', noIndex: true });
  const { firebaseReady, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();

  // Read mode and oobCode once without logging or storing in storage
  const modeRef = useRef((searchParams.get('mode') ?? '').trim());
  const codeRef = useRef((searchParams.get('oobCode') ?? '').trim());

  const [status, setStatus] = useState<ActionStatus>('loading');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const mode = modeRef.current;

  useEffect(() => {
    // Password reset is fully handled by ResetPasswordPage (verifyPasswordResetCode + form)
    if (mode === 'resetPassword') return;

    const oobCode = codeRef.current;
    if (!firebaseReady) {
      setStatus('error');
      setTitle('Configuration required');
      setMessage('Authentication service is not configured yet.');
      return;
    }

    if (!oobCode || !mode) {
      setStatus('error');
      setTitle('Invalid action link');
      setMessage('This link is missing required parameters. Please use the latest email link.');
      return;
    }

    let active = true;

    const processAction = async () => {
      try {
        if (mode === 'verifyEmail') {
          await applyUserActionCode(oobCode);
          await refreshUser();
          if (!active) return;
          setTitle('Email verified');
          setMessage('Your email address has been verified successfully.');
          setStatus('success');
        } else if (mode === 'recoverEmail') {
          const info = await checkUserActionCode(oobCode);
          await applyUserActionCode(oobCode);
          if (!active) return;
          const restoredEmail = info.data.email;
          setTitle('Email restored');
          setMessage(
            restoredEmail
              ? `Your account email has been restored to ${restoredEmail}. We recommend resetting your password if you did not request the change.`
              : 'Your previous email address has been restored. We recommend resetting your password if you did not request the change.'
          );
          setStatus('success');
        } else if (mode === 'verifyAndChangeEmail') {
          await applyUserActionCode(oobCode);
          await refreshUser();
          if (!active) return;
          setTitle('Email address updated');
          setMessage('Your new email address has been verified and applied to your account.');
          setStatus('success');
        } else {
          if (!active) return;
          setTitle('Unsupported action');
          setMessage('This email action link is not supported. Please return to login.');
          setStatus('error');
          return;
        }

        // Remove sensitive action parameters from the address bar immediately
        codeRef.current = '';
        window.history.replaceState({}, document.title, '/auth/action');
      } catch (err) {
        if (!active) return;
        codeRef.current = '';
        window.history.replaceState({}, document.title, '/auth/action');
        setTitle('Action link unavailable');
        setMessage(
          getFriendlyErrorMessage(
            err,
            'This link is invalid, expired, or has already been used.'
          )
        );
        setStatus('error');
      }
    };

    void processAction();

    return () => {
      active = false;
    };
  }, [mode, firebaseReady, refreshUser]);

  // Delegate resetPassword directly to the custom ResetPasswordPage UI on /auth/action
  if (mode === 'resetPassword') {
    return <ResetPasswordPage />;
  }

  return (
    <div className="space-y-5">
      <BrandMark />

      {!firebaseReady && <FirebaseSetupNotice />}

      {status === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center gap-3 py-8 text-center"
        >
          <Spinner size="lg" label="Processing link" />
          <p className="text-[14px] font-medium text-[var(--color-text)]">
            Processing your request...
          </p>
        </div>
      )}

      {status === 'success' && (
        <div className="space-y-4 text-center py-2" role="status" aria-live="polite">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-success-light)] text-[var(--color-success)] mx-auto">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="text-[20px] font-semibold text-[var(--color-text)]">{title}</h1>
            <p className="text-[14px] text-[var(--color-text-secondary)]">{message}</p>
          </div>
          <div className="space-y-2 pt-1">
            {mode === 'recoverEmail' && (
              <Link to="/forgot-password" className="block">
                <Button fullWidth>Reset Password</Button>
              </Link>
            )}
            <Link to="/login" replace className="block">
              <Button variant={mode === 'recoverEmail' ? 'outline' : 'primary'} fullWidth>
                Continue to Login
              </Button>
            </Link>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="space-y-4">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-light)] px-3.5 py-3 text-[13px] text-[var(--color-text)]"
          >
            <AlertCircle
              className="h-5 w-5 text-[var(--color-danger)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h1 className="font-semibold">{title}</h1>
              <p className="mt-0.5 text-[var(--color-text-secondary)]">{message}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Link to="/forgot-password" className="block">
              <Button fullWidth>Request New Reset Link</Button>
            </Link>
            <Link to="/login" className="block">
              <Button variant="ghost" fullWidth>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Login
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
