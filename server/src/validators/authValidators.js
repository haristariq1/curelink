import { z } from 'zod';
import { date, email, longText, name, password, phone } from './common.js';

const optionalDate = z.union([date, z.literal('')]).default('');

export const registerBody = z.object({ name, email, phone, password });

export const loginBody = z.object({ email, password: z.string().min(1, 'is required') });

export const profileBody = z.object({
  name,
  phone,
  dateOfBirth: optionalDate,
  allergies: longText(500).default(''),
});

export const passwordBody = z.object({
  currentPassword: z.string().min(1, 'is required'),
  newPassword: password,
});
