import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { APP_CONFIG } from '@/config/app';
import { FirebaseSetupNotice } from '@/components/common/FirebaseSetupNotice';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas/authSchemas';
import { loginWithGoogle, registerWithEmail } from '@/features/auth/services/authService';
import { useAuth } from '@/hooks/useAuth';
import { getFriendlyErrorMessage } from '@/utils/errors';
import { usePageMeta } from '@/utils/seo';

export function RegisterPage() {
  usePageMeta({ title: 'Create Account — WitSave365', noIndex: true });
  const { firebaseReady } = useAuth();
  const navigate = useNavigate();

  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);
    try {
      await registerWithEmail({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      toast.success('Account created. Welcome to WitSave365.');
      navigate('/app', { replace: true });
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    }
  };

  const handleGoogle = async () => {
    setFormError(null);
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogle(true);
      if (user) {
        toast.success('Welcome to WitSave365.');
        navigate('/app', { replace: true });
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
        <h1 className="text-[20px] font-semibold text-[var(--color-text)]">Create account</h1>
        <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">
          Start your 365-day money saving challenge today.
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
        label="Sign up with Google"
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
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          maxLength={APP_CONFIG.maxDisplayNameLength}
          error={errors.name?.message}
          disabled={!firebaseReady}
          {...register('name')}
        />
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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          maxLength={APP_CONFIG.maxPasswordLength}
          error={errors.password?.message}
          disabled={!firebaseReady}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          maxLength={APP_CONFIG.maxPasswordLength}
          error={errors.confirmPassword?.message}
          disabled={!firebaseReady}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          fullWidth
          loading={isSubmitting}
          disabled={!firebaseReady || googleLoading}
        >
          Create account
        </Button>
      </form>

      <p className="text-center text-[13px] text-[var(--color-text-muted)]">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-[var(--color-primary)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
