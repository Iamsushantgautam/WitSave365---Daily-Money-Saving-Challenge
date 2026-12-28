import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Checkbox } from '@/components/ui/Checkbox';
import { APP_CONFIG } from '@/config/app';
import { FirebaseSetupNotice } from '@/components/common/FirebaseSetupNotice';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/authSchemas';
import { loginWithEmail, loginWithGoogle } from '@/features/auth/services/authService';
import { useAuth } from '@/hooks/useAuth';
import { getFriendlyErrorMessage } from '@/utils/errors';
import { usePageMeta } from '@/utils/seo';

export function LoginPage() {
  usePageMeta({ title: 'Login — WitSave365', noIndex: true });
  const { firebaseReady } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/app';

  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  const rememberMe = watch('rememberMe');

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);
    try {
      await loginWithEmail(values);
      toast.success('Welcome back to WitSave365.');
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    }
  };

  const handleGoogle = async () => {
    setFormError(null);
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogle(rememberMe);
      if (user) {
        toast.success('Signed in with Google.');
        navigate(from, { replace: true });
      }
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold text-[var(--color-text)]">Sign in</h1>
        <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">
          Continue tracking your daily saving progress.
        </p>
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

      <GoogleSignInButton
        onClick={handleGoogle}
        loading={googleLoading}
        disabled={!firebaseReady || isSubmitting}
      />

      <div className="flex items-center gap-3 text-[12px] text-[var(--color-text-muted)]">
        <span className="h-px flex-1 bg-[var(--color-border)]" />
        <span>or email</span>
        <span className="h-px flex-1 bg-[var(--color-border)]" />
      </div>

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
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          maxLength={APP_CONFIG.maxPasswordLength}
          error={errors.password?.message}
          disabled={!firebaseReady}
          {...register('password')}
        />

        <div className="flex items-center justify-between gap-2">
          <Checkbox label="Remember me" {...register('rememberMe')} />
          <Link
            to="/forgot-password"
            className="text-[12px] font-medium text-[var(--color-primary)] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          loading={isSubmitting}
          disabled={!firebaseReady || googleLoading}
        >
          Sign in
        </Button>
      </form>

      <p className="text-center text-[13px] text-[var(--color-text-muted)]">
        New to WitSave365?{' '}
        <Link to="/register" className="font-medium text-[var(--color-primary)] hover:underline">
          Create account
        </Link>
      </p>
    </div>
  );
}
