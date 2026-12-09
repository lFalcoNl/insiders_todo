import type { RequestHandler } from 'express';
import bcrypt from 'bcrypt';
import { User } from '../models';
import { HttpError } from '../common/error-handler';
import type {
  ForgotInput,
  LoginInput,
  RegisterInput,
  ResendInput,
  ResetInput,
  VerifyInput
} from './auth.schema';
import { signToken } from './jwt';
import { DEMO_MAIL } from '../common/mailer';
import {
  checkCode,
  clearCode,
  issueCode,
  RESEND_COOLDOWN_MS,
  secondsUntilResend
} from './verification';

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

const resendIn = RESEND_COOLDOWN_MS / 1000;

const demo = (code: string | undefined) => (DEMO_MAIL && code ? { demoCode: code } : {});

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

  const code = await issueCode(user, 'verify');

  res.status(201).json({ email: user.email, needsVerification: true, resendIn, ...demo(code) });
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

  await checkCode(user, 'verify', code);

  await user.update({ emailVerifiedAt: new Date(), ...clearCode('verify') });

  res.status(200).json(authResponse(user));
};

export const resendCode: RequestHandler = async (req, res) => {
  const { email } = req.body as ResendInput;

  const user = await User.scope('withSecrets').findOne({ where: { email } });

  let code: string | undefined;
  if (user && !user.emailVerifiedAt) {
    code = await issueCode(user, 'verify');
  }

  res.status(200).json({ resendIn, ...demo(code) });
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as LoginInput;

  const user = await User.scope('withSecrets').findOne({ where: { email } });
  const isValid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  if (!user || !isValid) {
    throw new HttpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (!user.emailVerifiedAt) {
    let code: string | undefined;
    try {
      code = await issueCode(user, 'verify');
    } catch (error) {
      if (!(error instanceof HttpError)) {
        throw error;
      }
    }

    throw new HttpError(403, 'Verify your email to sign in', 'EMAIL_NOT_VERIFIED', {
      resendIn: secondsUntilResend(user, 'verify'),
      ...demo(code)
    });
  }

  res.status(200).json(authResponse(user));
};

export const forgotPassword: RequestHandler = async (req, res) => {
  const { email } = req.body as ForgotInput;

  const user = await User.scope('withSecrets').findOne({ where: { email } });

  let code: string | undefined;
  if (user) {
    try {
      code = await issueCode(user, 'reset');
    } catch (error) {
      if (!(error instanceof HttpError) || error.code !== 'RESEND_COOLDOWN') {
        throw error;
      }
    }
  }

  res.status(200).json({ resendIn, ...demo(code) });
};

export const resetPassword: RequestHandler = async (req, res) => {
  const { email, code, password } = req.body as ResetInput;

  const user = await User.scope('withSecrets').findOne({ where: { email } });

  if (!user) {
    throw new HttpError(400, 'Invalid or expired code', 'INVALID_CODE');
  }

  await checkCode(user, 'reset', code);

  const passwordHash = await bcrypt.hash(password, 10);

  await user.update({
    passwordHash,
    emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
    ...clearCode('reset'),
    ...clearCode('verify')
  });

  res.status(200).json({ message: 'Password updated' });
};
