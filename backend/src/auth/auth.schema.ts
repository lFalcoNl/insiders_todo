import { z } from 'zod';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(12, 'Use at least 12 characters')
    .max(72, 'Use 72 characters or fewer')
    .refine((value) => Buffer.byteLength(value) <= 72, {
      message: 'Password is too long'
    })
    .refine((value) => /\p{Lu}/u.test(value), {
      message: 'Include an uppercase letter'
    })
    .refine((value) => /\p{Ll}/u.test(value), {
      message: 'Include a lowercase letter'
    })
    .refine((value) => /\d/.test(value), {
      message: 'Include a number'
    })
    .refine((value) => /[^\p{L}\p{N}\s]/u.test(value), {
      message: 'Include a special character'
    })
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(72, 'Password is too long')
});

export const verifySchema = z.object({
  email,
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6 digit code')
});

export const resendSchema = z.object({ email });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyInput = z.infer<typeof verifySchema>;
export type ResendInput = z.infer<typeof resendSchema>;
