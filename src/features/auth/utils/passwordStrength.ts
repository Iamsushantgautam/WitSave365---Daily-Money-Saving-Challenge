export interface PasswordRequirement {
  id: 'length' | 'upper' | 'lower' | 'number' | 'special';
  label: string;
  met: boolean;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  barColorVar: string;
  percent: number;
  requirements: PasswordRequirement[];
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const requirements: PasswordRequirement[] = [
    { id: 'length', label: 'At least 8 characters', met: password.length >= 8 },
    { id: 'upper', label: 'One uppercase letter (A-Z)', met: /[A-Z]/.test(password) },
    { id: 'lower', label: 'One lowercase letter (a-z)', met: /[a-z]/.test(password) },
    { id: 'number', label: 'One number (0-9)', met: /\d/.test(password) },
    {
      id: 'special',
      label: 'One special character (!@#$...)',
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];

  if (!password) {
    return {
      score: 0,
      label: 'Too weak',
      barColorVar: 'var(--color-border-strong)',
      percent: 0,
      requirements,
    };
  }

  const metCount = requirements.filter((r) => r.met).length;

  if (password.length < 8 || metCount <= 1) {
    return {
      score: 1,
      label: 'Weak',
      barColorVar: 'var(--color-danger)',
      percent: 25,
      requirements,
    };
  }
  if (metCount === 2 || metCount === 3) {
    return {
      score: 2,
      label: 'Fair',
      barColorVar: 'var(--color-warning)',
      percent: 50,
      requirements,
    };
  }
  if (metCount === 4) {
    return {
      score: 3,
      label: 'Good',
      barColorVar: 'var(--color-info)',
      percent: 75,
      requirements,
    };
  }
  return {
    score: 4,
    label: 'Strong',
    barColorVar: 'var(--color-success)',
    percent: 100,
    requirements,
  };
}
