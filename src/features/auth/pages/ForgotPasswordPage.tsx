import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { APP_CONFIG } from '@/config/app';
import { BrandMark } from '@/components/common/BrandMark';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FirebaseSetupNotice } from '@/components/common/FirebaseSetupNotice';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/features/auth/schemas/authSchemas';
import { requestPasswordReset } from '@/features/auth/services/authService';
import { useAuth } from '@/hooks/useAuth';
import { getFriendlyErrorMessage } from '@/utils/errors';
import { usePageMeta } from '@/utils/seo';

const RESEND_COOLDOWN_SECONDS = 60;

function isAccountNotFoundError(err: unknown): boolean {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return (err as { code?: string }).code === 'auth/user-not-found';
  }
  return false;
}

export function ForgotPasswordPage() {
  usePageMeta({ title: 'Forgot Password — WitSave365', noIndex: true });
  const { firebaseReady } = useAuth();

  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const sendReset = async (email: string) => {
    try {
      await requestPasswordReset(email);
    } catch (err) {
      // Never disclose whether an email address is registered (prevent account enumeration)
      if (!isAccountNotFoundError(err)) {
        throw err;
      }
    }
  };

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    if (isSubmitting || cooldown > 0) return;
    setFormError(null);
    try {
      await sendReset(values.email);
      setSentEmail(values.email.trim());
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    }
  };

  const handleResend = async () => {
    if (!sentEmail || cooldown > 0 || resending) return;
    setFormError(null);
    setResending(true);
    try {
      await sendReset(sentEmail);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-start gap-3">
        <BrandMark />
        <div>
          <h1 className="text-[20px] font-semibold text-[var(--color-text)]">Forgot password</h1>
          <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">
            {sentEmail
              ? 'Check your inbox for a link to reset your password.'
              : 'Enter your registered email address and we will send you a password reset link.'}
          </p>
        </div>
      </div>

      {!firebaseReady && <FirebaseSetupNotice />}

      {formError && (
        <p
          role="alert"
          className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-light)] px-3 py-2 text-[13px] text-[var(--color-danger)]"
        >
          {formError}
        </p>
      )}

      {sentEmail ? (
        <div className="space-y-4">
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-success)] bg-[var(--color-success-light)] px-3.5 py-3 text-[13px] text-[var(--color-text)]"
          >
            <CheckCircle2
              className="h-5 w-5 text-[var(--color-success)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-medium">Reset link requested</p>
              <p className="text-[var(--color-text-secondary)]">
                If an account exists for <strong>{sentEmail}</strong>, a password reset link has
                been sent. Please check your inbox and spam folder.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            fullWidth
            loading={resending}
            disabled={cooldown > 0 || !firebaseReady}
            onClick={handleResend}
          >
            {cooldown > 0 ? `Resend link in ${cooldown}s` : 'Resend Reset Link'}
          </Button>

          <Link to="/login" className="block">
            <Button variant="ghost" fullWidth>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Login
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              maxLength={APP_CONFIG.maxEmailLength}
              error={errors.email?.message}
              disabled={!firebaseReady}
              {...register('email')}
            />
            <Button
              type="submit"
              fullWidth
              loading={isSubmitting}
              disabled={!firebaseReady || isSubmitting}
            >
              Send Reset Link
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
