import { z } from 'zod';
import { toMinutes } from '../utils/clinicTime.js';
import { date, email, id, longText, name, password, phone, time } from './common.js';

export const departmentBody = z.object({ name, description: longText(300).default('') });

const doctorFields = z.object({
  name,
  email,
  phone,
  department: id,
  qualification: longText(120).min(2, 'is required'),
  experienceYears: z.coerce.number().int().min(0).max(70).default(0),
  bio: longText(1000).default(''),
  workingDays: z
    .array(z.number().int().min(0).max(6))
    .min(1, 'must include at least one day')
    .transform((days) => [...new Set(days)].sort()),
  startTime: time,
  endTime: time,
  slotMinutes: z.coerce.number().int().min(5).max(120),
  daysOff: z
    .array(date)
    .max(100)
    .default([])
    .transform((days) => [...new Set(days)].sort()),
});

const fitsOneSlot = (doctor) => toMinutes(doctor.endTime) - toMinutes(doctor.startTime) >= doctor.slotMinutes;
const hoursMessage = { path: ['endTime'], message: 'must leave room for at least one appointment' };

export const createDoctorBody = doctorFields.extend({ password }).refine(fitsOneSlot, hoursMessage);

export const updateDoctorBody = doctorFields
  .extend({ password: z.union([password, z.literal('')]).optional() })
  .refine(fitsOneSlot, hoursMessage);

export const doctorSearchQuery = z.object({
  department: id.optional(),
  search: longText(80).optional(),
  date: date.optional(),
});

export const slotsQuery = z.object({ date, ignoreAppointment: id.optional() });

export const reportQuery = z
  .object({ from: date, to: date })
  .refine(({ from, to }) => from <= to, { path: ['to'], message: 'must be after the start date' });
