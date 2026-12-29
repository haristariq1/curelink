import { z } from 'zod';
import { STATUS } from '../config/constants.js';
import { date, id, longText, time } from './common.js';

export const bookBody = z.object({ doctorId: id, date, time, reason: longText(300).default('') });

export const rescheduleBody = z.object({ date, time });

export const statusBody = z.object({
  status: z.enum([STATUS.CHECKED_IN, STATUS.IN_CONSULTATION, STATUS.COMPLETED, STATUS.NO_SHOW]),
});

export const listQuery = z.object({
  from: date.optional(),
  to: date.optional(),
  status: z.enum(Object.values(STATUS)).optional(),
  doctor: id.optional(),
  sort: z.enum(['oldest', 'newest']).default('oldest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(20),
});

export const recordBody = z.object({
  diagnosis: longText(500).min(1, 'is required'),
  notes: longText(2000).default(''),
  medicines: z
    .array(
      z.object({
        name: longText(120).min(1, 'is required'),
        dosage: longText(80).default(''),
        frequency: longText(80).default(''),
        duration: longText(80).default(''),
      }),
    )
    .max(30)
    .default([]),
});
