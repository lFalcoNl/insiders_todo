import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import type { User } from '../models';
import { HttpError } from '../common/error-handler';
import { sendVerificationCode } from '../common/mailer';
import { JWT_SECRET } from './jwt';

export const CODE_TTL_MS = 10 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;
export const MAX_ATTEMPTS = 5;

const hashCode = (userId: number, code: string): string => {
  return createHmac('sha256', JWT_SECRET).update(`${userId}:${code}`).digest('hex');
};

export const codeMatches = (user: User, code: string): boolean => {
  if (!user.verificationCodeHash) {
    return false;
  }

  const expected = Buffer.from(user.verificationCodeHash, 'hex');
  const actual = Buffer.from(hashCode(user.id, code), 'hex');

  return expected.length === actual.length && timingSafeEqual(expected, actual);
};

export const secondsUntilResend = (user: User): number => {
  if (!user.verificationSentAt) {
    return 0;
  }

  const left = user.verificationSentAt.getTime() + RESEND_COOLDOWN_MS - Date.now();
  return left > 0 ? Math.ceil(left / 1000) : 0;
};

export const issueCode = async (user: User): Promise<void> => {
  const wait = secondsUntilResend(user);

  if (wait > 0) {
    throw new HttpError(429, `Wait ${wait}s before requesting a new code`, 'RESEND_COOLDOWN', {
      retryAfter: wait
    });
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await sendVerificationCode(user.email, code);

  await user.update({
    verificationCodeHash: hashCode(user.id, code),
    verificationExpiresAt: new Date(Date.now() + CODE_TTL_MS),
    verificationSentAt: new Date(),
    verificationAttempts: 0
  });
};
