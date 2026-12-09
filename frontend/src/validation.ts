export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 72;
export const EMAIL_MAX = 254;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateEmail = (value: string): string | null => {
  const email = value.trim();

  if (!email) return 'Enter your email';
  if (email.length > EMAIL_MAX) return 'Email is too long';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address';

  return null;
};

export type PasswordRule = {
  id: string;
  label: string;
  test: (value: string) => boolean;
};

const byteLength = (value: string) => new TextEncoder().encode(value).length;

export const PASSWORD_RULES: PasswordRule[] = [
  { id: 'length', label: `At least ${PASSWORD_MIN} characters`, test: (value) => value.length >= PASSWORD_MIN && value.length <= PASSWORD_MAX && byteLength(value) <= PASSWORD_MAX },
  { id: 'upper', label: 'An uppercase letter', test: (value) => /\p{Lu}/u.test(value) },
  { id: 'lower', label: 'A lowercase letter', test: (value) => /\p{Ll}/u.test(value) },
  { id: 'number', label: 'A number', test: (value) => /\d/.test(value) },
  { id: 'special', label: 'A special character', test: (value) => /[^\p{L}\p{N}\s]/u.test(value) }
];

export const validateNewPassword = (value: string): string | null => {
  if (!value) return 'Choose a password';
  if (value.length > PASSWORD_MAX) return `Use ${PASSWORD_MAX} characters or fewer`;

  const failed = PASSWORD_RULES.find((rule) => !rule.test(value));
  return failed ? `Password needs: ${failed.label.toLowerCase()}` : null;
};

export const validateCurrentPassword = (value: string): string | null => {
  return value ? null : 'Enter your password';
};
