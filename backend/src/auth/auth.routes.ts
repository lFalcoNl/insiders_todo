import { Router } from 'express';
import { validate } from '../common/validate';
import { rateLimit } from '../common/rate-limit';
import { loginSchema, registerSchema, resendSchema, verifySchema } from './auth.schema';
import { login, register, resendCode, verifyEmail } from './auth.controller';

const router = Router();

router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    message: 'Too many attempts. Try again in a few minutes'
  })
);

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/verify', validate(verifySchema), verifyEmail);
router.post('/resend', validate(resendSchema), resendCode);

export default router;
