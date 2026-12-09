import jwt from 'jsonwebtoken';

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error('JWT_SECRET is empty');
}

export const JWT_SECRET: string = secret;

type TokenPayload = { userId: number };

export const signToken = (userId: number): string => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '1d' });
};

export const verifyToken = (token: string): TokenPayload => {
  const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });

  if (typeof payload === 'string' || typeof payload.userId !== 'number') {
    throw new Error('Invalid token payload');
  }

  return { userId: payload.userId };
};
