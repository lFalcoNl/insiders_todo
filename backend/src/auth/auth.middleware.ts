import type { RequestHandler } from 'express';
import { HttpError } from '../common/error-handler';
import { User } from '../models';
import { verifyToken } from './jwt';

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authorization token is missing');
  }

  const token = header.slice('Bearer '.length);

  let userId: number;
  try {
    userId = verifyToken(token).userId;
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }

  const user = await User.findByPk(userId, { attributes: ['id'] });
  if (!user) {
    throw new HttpError(401, 'Account no longer exists');
  }

  req.userId = user.id;
  next();
};
