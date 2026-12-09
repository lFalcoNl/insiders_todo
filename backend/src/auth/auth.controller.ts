import type { RequestHandler } from 'express';
import bcrypt from 'bcrypt';
import { User } from '../models';
import { HttpError } from '../common/error-handler';
import type { AuthInput } from './auth.schema';
import { signToken } from './jwt';

export const register: RequestHandler = async (req, res) => {
  const { email, password } = req.body as AuthInput;

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw new HttpError(409, 'Email already in use');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash });

  res.status(201).json({
    token: signToken(user.id),
    user: { id: user.id, email: user.email }
  });
};
export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as AuthInput;

  const user = await User.scope('withPassword').findOne({ where: { email } });
  const isValid = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;

  if (!user || !isValid) {
    throw new HttpError(401, 'Invalid email or password');
  }

  res.status(200).json({
    token: signToken(user.id),
    user: { id: user.id, email: user.email }
  });
};
