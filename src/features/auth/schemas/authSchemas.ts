import { z } from 'zod';
import { APP_CONFIG } from '@/config/app';

const emailField = z
  .string()
  .trim()
  .min(1, 'Please enter your email address.')
  .max(APP_CONFIG.maxEmailLength, `Email must be ${APP_CONFIG.maxEmailLength} characters or fewer.`)
  .email('Please enter a valid email address.');

const newPasswordField = z
  .string()
  .min(
    APP_CONFIG.minPasswordLength,
    `Password must be at least ${APP_CONFIG.minPasswordLength} characters.`
  )
  .max(
    APP_CONFIG.maxPasswordLength,
    `Password must be ${APP_CONFIG.maxPasswordLength} characters or fewer.`
  );

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(
      APP_CONFIG.minLoginPasswordLength,
      `Password must be at least ${APP_CONFIG.minLoginPasswordLength} characters.`
    )
    .max(
      APP_CONFIG.maxPasswordLength,
      `Password must be ${APP_CONFIG.maxPasswordLength} characters or fewer.`
    ),
  rememberMe: z.boolean(),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(
        APP_CONFIG.minDisplayNameLength,
        `Name must be at least ${APP_CONFIG.minDisplayNameLength} characters.`
      )
      .max(
        APP_CONFIG.maxDisplayNameLength,
        `Name must be ${APP_CONFIG.maxDisplayNameLength} characters or fewer.`
      ),
    email: emailField,
    password: newPasswordField,
    confirmPassword: z
      .string()
      .min(APP_CONFIG.minPasswordLength, 'Please confirm your password.')
      .max(
        APP_CONFIG.maxPasswordLength,
        `Password must be ${APP_CONFIG.maxPasswordLength} characters or fewer.`
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    password: newPasswordField,
    confirmPassword: z
      .string()
      .min(APP_CONFIG.minPasswordLength, 'Please confirm your new password.')
      .max(
        APP_CONFIG.maxPasswordLength,
        `Password must be ${APP_CONFIG.maxPasswordLength} characters or fewer.`
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(APP_CONFIG.minLoginPasswordLength, 'Enter your current password.')
      .max(
        APP_CONFIG.maxPasswordLength,
        `Password must be ${APP_CONFIG.maxPasswordLength} characters or fewer.`
      ),
    newPassword: newPasswordField,
    confirmPassword: z
      .string()
      .min(APP_CONFIG.minPasswordLength, 'Please confirm your new password.')
      .max(
        APP_CONFIG.maxPasswordLength,
        `Password must be ${APP_CONFIG.maxPasswordLength} characters or fewer.`
      ),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must be different from your current password.',
    path: ['newPassword'],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
