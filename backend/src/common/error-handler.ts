import type { ErrorRequestHandler, RequestHandler } from 'express';
import { UniqueConstraintError } from 'sequelize';

export class HttpError extends Error {
  status: number;
  code?: string;
  extra?: Record<string, unknown>;

  constructor(
    status: number,
    message: string,
    code?: string,
    extra?: Record<string, unknown>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ message: 'Route not found' });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({
      message: err.message,
      ...(err.code && { code: err.code }),
      ...err.extra
    });
    return;
  }

  if (err instanceof UniqueConstraintError) {
    res.status(409).json({ message: 'Email already in use', code: 'EMAIL_TAKEN' });
    return;
  }

  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'Invalid JSON body' });
    return;
  }

  if (err?.type === 'entity.too.large') {
    res.status(413).json({ message: 'Request body is too large' });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
};
