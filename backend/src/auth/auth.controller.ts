import type { RequestHandler } from 'express';
import bcrypt from 'bcrypt';
import { User } from '../models';
import { HttpError } from '../common/error-handler';
import type { LoginInput, RegisterInput, ResendInput, VerifyInput } from './auth.schema';
import { signToken } from './jwt';
import {
  codeMatches,
  issueCode,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_MS,
  secondsUntilResend
} from './verification';

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

const resendIn = RESEND_COOLDOWN_MS / 1000;

const authResponse = (user: User) => ({
  token: signToken(user.id),
  user: { id: user.id, email: user.email }
});

export const register: RequestHandler = async (req, res) => {
  const { email, password } = req.body as RegisterInput;

  const existing = await User.scope('withSecrets').findOne({ where: { email } });
  if (existing?.emailVerifiedAt) {
    throw new HttpError(409, 'Email already in use', 'EMAIL_TAKEN');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let user = existing;
  if (user) {
    await user.update({ passwordHash });
  } else {
    user = await User.create({ email, passwordHash });
  }

  await issueCode(user);

  res.status(201).json({ email: user.email, needsVerification: true, resendIn });
};

export const verifyEmail: RequestHandler = async (req, res) => {
  const { email, code } = req.body as VerifyInput;

  const user = await User.scope('withSecrets').findOne({ where: { email } });

  if (!user) {
    throw new HttpError(400, 'Invalid or expired code', 'INVALID_CODE');
  }

  if (user.emailVerifiedAt) {
    throw new HttpError(409, 'Email is already verified. Sign in instead', 'ALREADY_VERIFIED');
  }

  if (
    !user.verificationCodeHash ||
    !user.verificationExpiresAt ||
    user.verificationExpiresAt.getTime() < Date.now()
  ) {
    throw new HttpError(400, 'This code has expired. Request a new one', 'CODE_EXPIRED');
  }

  if (user.verificationAttempts >= MAX_ATTEMPTS) {
    throw new HttpError(429, 'Too many wrong codes. Request a new one', 'TOO_MANY_ATTEMPTS');
  }

  if (!codeMatches(user, code)) {
    await user.increment('verificationAttempts');
    const left = MAX_ATTEMPTS - user.verificationAttempts - 1;
    throw new HttpError(
      400,
      left > 0 ? `Wrong code. ${left} attempts left` : 'Wrong code. Request a new one',
      'INVALID_CODE'
    );
  }

  await user.update({
    emailVerifiedAt: new Date(),
    verificationCodeHash: null,
    verificationExpiresAt: null,
    verificationAttempts: 0
  });

  res.status(200).json(authResponse(user));
};

export const resendCode: RequestHandler = async (req, res) => {
  const { email } = req.body as ResendInput;

  const user = await User.scope('withSecrets').findOne({ where: { email } });

  if (user && !user.emailVerifiedAt) {
    await issueCode(user);
  }

  res.status(200).json({ resendIn });
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as LoginInput;

  const user = await User.scope('withSecrets').findOne({ where: { email } });
  const isValid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  if (!user || !isValid) {
    throw new HttpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (!user.emailVerifiedAt) {
    try {
      await issueCode(user);
    } catch (error) {
      if (!(error instanceof HttpError)) {
        throw error;
      }
    }

    throw new HttpError(403, 'Verify your email to sign in', 'EMAIL_NOT_VERIFIED', {
      resendIn: secondsUntilResend(user)
    });
  }

  res.status(200).json(authResponse(user));
};
