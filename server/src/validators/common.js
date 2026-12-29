import { z } from 'zod';
import { PHONE_COUNTRY_CODE } from '../config/constants.js';

function isRealDate(text) {
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

export const id = z.string().regex(/^[a-f\d]{24}$/i, 'is not valid');
export const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'must look like 2026-01-31')
  .refine(isRealDate, 'is not a real date');
export const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'must look like 09:30');

export const name = z.string().trim().min(2, 'is too short').max(80, 'is too long');
export const email = z.string().trim().toLowerCase().pipe(z.email('is not a valid email address'));
// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
export const password = z
  .string()
  .min(8, 'must have at least 8 characters')
  .refine((text) => Buffer.byteLength(text) <= 72, 'is too long');
export const phone = z
  .string()
  .transform((text) => text.replace(/[\s()-]/g, '').replace(/^0(?!0)/, PHONE_COUNTRY_CODE))
  .pipe(z.string().regex(/^\+\d{8,15}$/, 'must look like 0300 1234567 or +92 300 1234567'));

export const longText = (max = 1000) => z.string().trim().max(max, `must be under ${max} characters`);
