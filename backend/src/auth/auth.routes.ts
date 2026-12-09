import { Router } from 'express';
import { validate } from '../common/validate';
import { authSchema } from './auth.schema';
import { login, register } from './auth.controller';

const router = Router();

router.post('/register', validate(authSchema), register);
router.post('/login', validate(authSchema), login);

export default router;
