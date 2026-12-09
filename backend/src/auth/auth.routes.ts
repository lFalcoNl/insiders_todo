import { Router } from 'express';
import { validate } from '../common/validate';
import { rateLimit } from '../common/rate-limit';
import {
  forgotSchema,
  loginSchema,
  registerSchema,
  resendSchema,
  resetSchema,
  verifySchema
} from './auth.schema';
import {
  forgotPassword,
  login,
  register,
  resendCode,
  resetPassword,
  verifyEmail
} from './auth.controller';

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
router.post('/forgot', validate(forgotSchema), forgotPassword);
router.post('/reset', validate(resetSchema), resetPassword);

export default router;
