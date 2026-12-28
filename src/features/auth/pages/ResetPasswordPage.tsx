import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { APP_CONFIG } from '@/config/app';
import { BrandMark } from '@/components/common/BrandMark';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { FirebaseSetupNotice } from '@/components/common/FirebaseSetupNotice';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/features/auth/schemas/authSchemas';
import {
  confirmUserPasswordReset,
  verifyUserPasswordResetCode,
} from '@/features/auth/services/authService';
import { evaluatePasswordStrength } from '@/features/auth/utils/passwordStrength';
import { useAuth } from '@/hooks/useAuth';
import { getFriendlyErrorMessage } from '@/utils/errors';
import { usePageMeta } from '@/utils/seo';

type ResetPageStatus = 'verifying' | 'ready' | 'invalid' | 'unsupported_mode' | 'success';

const REDIRECT_SECONDS = 5;

function getCodeErrorMessage(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code ?? '')
      : '';

  switch (code) {
    case 'auth/expired-action-code':
      return 'This password reset link has expired. Please request a new reset link.';
    case 'auth/invalid-action-code':
      return 'This password reset link is invalid or has already been used. Please request a new reset link.';
    case 'auth/network-request-failed':
      return 'Network connection error. Please check your internet connection and reload this page.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes before trying again.';
    default:
      return getFriendlyErrorMessage(
        err,
        'Unable to verify this password reset link. Please request a new one.'
      );
  }
}

export function ResetPasswordPage() {
  usePageMeta({ title: 'Reset Password — WitSave365', noIndex: true });
  const { firebaseReady } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Read mode and oobCode once without logging or persisting them
  const initialMode = useRef(searchParams.get('mode') ?? '');
  const initialCode = useRef(searchParams.get('oobCode') ?? '');

  const [status, setStatus] = useState<ResetPageStatus>('verifying');
  const [verifiedEmail, setVerifiedEmail] = useState<string>('');
  const [verifyError, setVerifyError] = useState<string>('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState(REDIRECT_SECONDS);

  const newPwdId = useId();
  const confirmPwdId = useId();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const passwordValue = watch('password');
  const strength = useMemo(() => evaluatePasswordStrength(passwordValue), [passwordValue]);

  // Verify mode and action code on mount before displaying the form
  useEffect(() => {
    const mode = initialMode.current;
    const oobCode = initialCode.current;

    if (!firebaseReady) {
      setStatus('invalid');
      setVerifyError('Authentication service is not configured yet.');
      return;
    }

    if (!oobCode) {
      setStatus('invalid');
      setVerifyError('Missing password reset code. Please open the full link from your email.');
      return;
    }

    if (mode !== 'resetPassword') {
      // Gracefully inform user if another Firebase email action shares this URL
      setStatus('unsupported_mode');
      return;
    }

    let active = true;
    verifyUserPasswordResetCode(oobCode)
      .then((email) => {
        if (!active) return;
        setVerifiedEmail(email);
        setStatus('ready');
      })
      .catch((err) => {
        if (!active) return;
        setVerifyError(getCodeErrorMessage(err));
        setStatus('invalid');
      });

    return () => {
      active = false;
    };
  }, [firebaseReady]);

  // Strip sensitive query parameters and auto-redirect to /login after 5 seconds on success
  useEffect(() => {
    if (status !== 'success') return;

    window.history.replaceState({}, document.title, window.location.pathname);

    if (redirectCountdown <= 0) {
      navigate('/login', { replace: true });
      return;
    }

    const timer = window.setInterval(() => {
      setRedirectCountdown((prev) => prev - 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [status, redirectCountdown, navigate]);

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (isSubmitting) return;
    setSubmitError(null);
    const oobCode = initialCode.current;
    if (!oobCode) {
      setVerifyError('Missing password reset code. Please request a new reset link.');
      setStatus('invalid');
      return;
    }

    try {
      await confirmUserPasswordReset(oobCode, values.password);
      // Clear code from memory after successful confirmation
      initialCode.current = '';
      setRedirectCountdown(REDIRECT_SECONDS);
      setStatus('success');
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code ?? '')
          : '';
      if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
        setVerifyError(getCodeErrorMessage(err));
        setStatus('invalid');
        return;
      }
      setSubmitError(getFriendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-start gap-3">
        <BrandMark />
        {status === 'ready' && (
          <div>
            <h1 className="text-[20px] font-semibold text-[var(--color-text)]">
              Reset your password
            </h1>
            <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">
              {verifiedEmail
                ? `Create a new password for ${verifiedEmail}.`
                : 'Create a strong new password for your account.'}
            </p>
          </div>
        )}
      </div>

      {!firebaseReady && <FirebaseSetupNotice />}

      {status === 'verifying' && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center gap-3 py-8 text-center"
        >
          <Spinner size="lg" label="Verifying reset link" />
          <div className="space-y-1">
            <p className="text-[14px] font-medium text-[var(--color-text)]">
              Verifying reset link...
            </p>
            <p className="text-[13px] text-[var(--color-text-muted)]">
              Please wait while we confirm your link is valid.
            </p>
          </div>
        </div>
      )}

      {status === 'unsupported_mode' && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-warning)] bg-[var(--color-warning-light)] px-3.5 py-3 text-[13px] text-[var(--color-text)]">
            <AlertCircle
              className="h-5 w-5 text-[var(--color-warning)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h1 className="font-semibold">Unsupported action link</h1>
              <p className="mt-0.5 text-[var(--color-text-secondary)]">
                This page handles password reset links only. Please open the correct link from your
                email or return to login.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <Link to="/forgot-password" className="block">
              <Button fullWidth>Request New Reset Link</Button>
            </Link>
            <Link to="/login" className="block">
              <Button variant="outline" fullWidth>
                Back to Login
              </Button>
            </Link>
          </div>
        </div>
      )}

      {status === 'invalid' && (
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
              <h1 className="font-semibold">Reset link unavailable</h1>
              <p className="mt-0.5 text-[var(--color-text-secondary)]">{verifyError}</p>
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

      {status === 'success' && (
        <div className="space-y-4 text-center py-2" role="status" aria-live="polite">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-success-light)] text-[var(--color-success)] mx-auto">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="text-[20px] font-semibold text-[var(--color-text)]">
              Password Updated
            </h1>
            <p className="text-[14px] text-[var(--color-text-secondary)]">
              Your password has been reset successfully.
            </p>
            <p className="text-[12px] text-[var(--color-text-muted)] tabular-nums">
              Redirecting to login in {Math.max(0, redirectCountdown)}s...
            </p>
          </div>
          <Link to="/login" replace className="block pt-1">
            <Button fullWidth>Continue to Login</Button>
          </Link>
        </div>
      )}

      {status === 'ready' && (
        <div className="space-y-4">
          {submitError && (
            <p
              role="alert"
              className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-light)] px-3 py-2 text-[13px] text-[var(--color-danger)]"
            >
              {submitError}
            </p>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* New Password with Show/Hide toggle */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={newPwdId}
                className="text-[13px] font-medium text-[var(--color-text)]"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id={newPwdId}
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  maxLength={APP_CONFIG.maxPasswordLength}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? `${newPwdId}-error` : undefined}
                  className={`h-[40px] w-full rounded-[var(--radius-md)] border bg-[var(--color-background)] pl-3 pr-10 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors ${
                    errors.password
                      ? 'border-[var(--color-danger)]'
                      : 'border-[var(--color-border)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-primary)]'
                  }`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((v) => !v)}
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] cursor-pointer"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p
                  id={`${newPwdId}-error`}
                  role="alert"
                  className="text-[12px] text-[var(--color-danger)]"
                >
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Password Strength Indicator & Requirements */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[var(--color-text-muted)]">Password strength</span>
                <span
                  className="font-medium"
                  style={{ color: passwordValue ? strength.barColorVar : 'var(--color-text-muted)' }}
                >
                  {passwordValue ? strength.label : '—'}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Password strength"
                aria-valuenow={strength.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]"
              >
                <div
                  className="h-full transition-all duration-[var(--transition-normal)]"
                  style={{
                    width: `${strength.percent}%`,
                    backgroundColor: strength.barColorVar,
                  }}
                />
              </div>

              <ul className="grid grid-cols-1 gap-1 pt-1 text-[12px]">
                {strength.requirements.map((req) => (
                  <li
                    key={req.id}
                    className={`flex items-center gap-1.5 ${
                      req.met ? 'text-[var(--color-success)]' : 'text-[var(--color-text-muted)]'
                    }`}
                  >
                    {req.met ? (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Circle className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{req.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Confirm New Password with Show/Hide toggle */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={confirmPwdId}
                className="text-[13px] font-medium text-[var(--color-text)]"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id={confirmPwdId}
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  maxLength={APP_CONFIG.maxPasswordLength}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? `${confirmPwdId}-error` : undefined}
                  className={`h-[40px] w-full rounded-[var(--radius-md)] border bg-[var(--color-background)] pl-3 pr-10 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors ${
                    errors.confirmPassword
                      ? 'border-[var(--color-danger)]'
                      : 'border-[var(--color-border)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-primary)]'
                  }`}
                  {...register('confirmPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p
                  id={`${confirmPwdId}-error`}
                  role="alert"
                  className="text-[12px] text-[var(--color-danger)]"
                >
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button type="submit" fullWidth loading={isSubmitting} disabled={isSubmitting}>
              Reset Password
            </Button>
          </form>

          <p className="text-center text-[13px] text-[var(--color-text-muted)]">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-medium text-[var(--color-primary)] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Login
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
