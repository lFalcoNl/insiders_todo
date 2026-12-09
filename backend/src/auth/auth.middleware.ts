import type { RequestHandler } from 'express';
import { HttpError } from '../common/error-handler';
import { verifyToken } from './jwt';

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authorization token is missing');
  }

  const token = header.slice('Bearer '.length);

  try {
    req.userId = verifyToken(token).userId;
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }

  next();
};
