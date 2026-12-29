import { Router } from 'express';
import * as controller from '../controllers/authController.js';
import { requireLogin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { loginBody, passwordBody, profileBody, registerBody } from '../validators/authValidators.js';

export const authRoutes = Router();

authRoutes.post('/register', authLimiter, validateBody(registerBody), controller.register);
authRoutes.post('/login', authLimiter, validateBody(loginBody), controller.login);
authRoutes.get('/me', requireLogin, controller.getProfile);
authRoutes.put('/me', requireLogin, validateBody(profileBody), controller.updateProfile);
authRoutes.put('/password', authLimiter, requireLogin, validateBody(passwordBody), controller.changePassword);
