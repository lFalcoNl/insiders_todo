import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import type { User } from '../models';
import { HttpError } from '../common/error-handler';
import { sendCodeEmail, type CodePurpose } from '../common/mailer';
import { JWT_SECRET } from './jwt';

export const CODE_TTL_MS = 10 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;
export const MAX_ATTEMPTS = 5;

type CodeState = {
  hash: string | null;
  expires: Date | null;
  sent: Date | null;
  attempts: number;
};

const readState = (user: User, purpose: CodePurpose): CodeState => {
  return purpose === 'verify'
    ? {
        hash: user.verificationCodeHash,
        expires: user.verificationExpiresAt,
        sent: user.verificationSentAt,
        attempts: user.verificationAttempts
      }
    : {
        hash: user.resetCodeHash,
        expires: user.resetExpiresAt,
        sent: user.resetSentAt,
        attempts: user.resetAttempts
      };
};

const writeState = (purpose: CodePurpose, state: Partial<CodeState>) => {
  return purpose === 'verify'
    ? {
        ...('hash' in state && { verificationCodeHash: state.hash }),
        ...('expires' in state && { verificationExpiresAt: state.expires }),
        ...('sent' in state && { verificationSentAt: state.sent }),
        ...('attempts' in state && { verificationAttempts: state.attempts })
      }
    : {
        ...('hash' in state && { resetCodeHash: state.hash }),
        ...('expires' in state && { resetExpiresAt: state.expires }),
        ...('sent' in state && { resetSentAt: state.sent }),
        ...('attempts' in state && { resetAttempts: state.attempts })
      };
};

export const clearCode = (purpose: CodePurpose) => {
  return writeState(purpose, { hash: null, expires: null, attempts: 0 });
};

const hashCode = (userId: number, purpose: CodePurpose, code: string): string => {
  return createHmac('sha256', JWT_SECRET).update(`${purpose}:${userId}:${code}`).digest('hex');
};

export const secondsUntilResend = (user: User, purpose: CodePurpose): number => {
  const { sent } = readState(user, purpose);

  if (!sent) {
    return 0;
  }

  const left = sent.getTime() + RESEND_COOLDOWN_MS - Date.now();
  return left > 0 ? Math.ceil(left / 1000) : 0;
};

export const issueCode = async (user: User, purpose: CodePurpose): Promise<string> => {
  const wait = secondsUntilResend(user, purpose);

  if (wait > 0) {
    throw new HttpError(429, `Wait ${wait}s before requesting a new code`, 'RESEND_COOLDOWN', {
      retryAfter: wait
    });
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await sendCodeEmail(user.email, code, purpose);

  await user.update(
    writeState(purpose, {
      hash: hashCode(user.id, purpose, code),
      expires: new Date(Date.now() + CODE_TTL_MS),
      sent: new Date(),
      attempts: 0
    })
  );

  return code;
};

export const checkCode = async (user: User, purpose: CodePurpose, code: string): Promise<void> => {
  const state = readState(user, purpose);

  if (!state.hash || !state.expires || state.expires.getTime() < Date.now()) {
    throw new HttpError(400, 'This code has expired. Request a new one', 'CODE_EXPIRED');
  }

  if (state.attempts >= MAX_ATTEMPTS) {
    throw new HttpError(429, 'Too many wrong codes. Request a new one', 'TOO_MANY_ATTEMPTS');
  }

  const expected = Buffer.from(state.hash, 'hex');
  const actual = Buffer.from(hashCode(user.id, purpose, code), 'hex');
  const matches = expected.length === actual.length && timingSafeEqual(expected, actual);

  if (!matches) {
    await user.update(writeState(purpose, { attempts: state.attempts + 1 }));
    const left = MAX_ATTEMPTS - state.attempts - 1;
    throw new HttpError(
      400,
      left > 0 ? `Wrong code. ${left} attempts left` : 'Wrong code. Request a new one',
      'INVALID_CODE'
    );
  }
};
