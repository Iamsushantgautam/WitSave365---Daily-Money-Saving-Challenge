import { describe, expect, it } from 'vitest';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '@/features/auth/schemas/authSchemas';
import { evaluatePasswordStrength } from '@/features/auth/utils/passwordStrength';
import { getFriendlyErrorMessage } from '@/utils/errors';

describe('Forgot password & Reset password schemas', () => {
  it('validates email format on forgot password', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'user@example.com' }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: 'not-an-email' }).success).toBe(false);
    expect(forgotPasswordSchema.safeParse({ email: '' }).success).toBe(false);
  });

  it('rejects short passwords and mismatches on reset password', () => {
    expect(
      resetPasswordSchema.safeParse({ password: 'short', confirmPassword: 'short' }).success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        password: 'StrongPassword1!',
        confirmPassword: 'DifferentPassword1!',
      }).success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        password: 'StrongPassword1!',
        confirmPassword: 'StrongPassword1!',
      }).success
    ).toBe(true);
    expect(
      resetPasswordSchema.safeParse({
        password: 'a'.repeat(129),
        confirmPassword: 'a'.repeat(129),
      }).success
    ).toBe(false);
  });

  it('enforces max lengths and prevents reusing current password on change password', () => {
    expect(
      loginSchema.safeParse({
        email: `${'a'.repeat(250)}@example.com`,
        password: 'password123',
        rememberMe: true,
      }).success
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        name: 'A'.repeat(41),
        email: 'user@example.com',
        password: 'StrongPassword1!',
        confirmPassword: 'StrongPassword1!',
      }).success
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'SamePassword1!',
        newPassword: 'SamePassword1!',
        confirmPassword: 'SamePassword1!',
      }).success
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'OldPassword1!',
        newPassword: 'NewPassword2!',
        confirmPassword: 'NewPassword2!',
      }).success
    ).toBe(true);
  });
});

describe('Password strength indicator', () => {
  it('rates empty, weak, fair, good, and strong passwords accurately', () => {
    expect(evaluatePasswordStrength('').score).toBe(0);
    expect(evaluatePasswordStrength('abc').label).toBe('Weak');
    expect(evaluatePasswordStrength('abcdefgh').label).toBe('Fair');
    expect(evaluatePasswordStrength('Abcdefgh1').label).toBe('Good');
    expect(evaluatePasswordStrength('Abcdefgh1!').label).toBe('Strong');
    expect(evaluatePasswordStrength('Abcdefgh1!').percent).toBe(100);
  });

  it('reports all 5 requirements correctly', () => {
    const res = evaluatePasswordStrength('WitSave365!');
    expect(res.requirements.every((r) => r.met)).toBe(true);
  });
});

describe('Password reset Firebase error mapping', () => {
  it('maps expired, invalid, weak, rate-limit, and network errors cleanly', () => {
    expect(getFriendlyErrorMessage({ code: 'auth/expired-action-code' })).toMatch(/expired/i);
    expect(getFriendlyErrorMessage({ code: 'auth/invalid-action-code' })).toMatch(/invalid/i);
    expect(getFriendlyErrorMessage({ code: 'auth/weak-password' })).toMatch(/stronger password/i);
    expect(getFriendlyErrorMessage({ code: 'auth/too-many-requests' })).toMatch(/Too many attempts/i);
    expect(getFriendlyErrorMessage({ code: 'auth/network-request-failed' })).toMatch(/Network/i);
  });
});
