import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

// Slows down password guessing. Successful logins are not counted.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  skip: () => env.isTest,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});
