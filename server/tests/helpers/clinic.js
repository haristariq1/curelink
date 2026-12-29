import './testEnv.js';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../../src/app.js';
import { connectDatabase, disconnectDatabase } from '../../src/config/db.js';
import { Appointment } from '../../src/models/Appointment.js';
import { Department } from '../../src/models/Department.js';
import { Doctor } from '../../src/models/Doctor.js';
import { User } from '../../src/models/User.js';
import { addDays, clinicNow } from '../../src/utils/clinicTime.js';
import { createToken } from '../../src/utils/token.js';

export const api = request(app);
export const PASSWORD = 'Test@12345';
export const today = clinicNow().date;
export const tomorrow = addDays(today, 1);

let counter = 0;

export async function openClinic() {
  await connectDatabase();
}

export async function closeClinic() {
  await new Promise((resolve) => setTimeout(resolve, 100)); // let background notifications finish
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
}

export async function createUser(role = 'patient') {
  counter += 1;
  const user = await User.create({
    name: `${role} ${counter}`,
    email: `${role}${counter}@test.test`,
    phone: '+923001234567',
    password: PASSWORD,
    role,
  });
  return { user, auth: { Authorization: `Bearer ${createToken(user)}` } };
}

export async function createDoctor(schedule = {}) {
  const { user, auth } = await createUser('doctor');
  const department = await Department.create({ name: `Department ${counter}` });
  const doctor = await Doctor.create({
    user: user._id,
    department: department._id,
    qualification: 'MBBS',
    workingDays: [0, 1, 2, 3, 4, 5, 6],
    startTime: '09:00',
    endTime: '12:00',
    slotMinutes: 20,
    ...schedule,
  });
  return { user, auth, doctor, department };
}

// Puts an appointment straight in the database, for cases the API would not allow (such as today's past).
export function placeAppointment(patient, doctor, fields = {}) {
  return Appointment.create({
    patient: patient._id,
    doctor: doctor._id,
    date: today,
    time: '09:00',
    durationMinutes: 20,
    ...fields,
  });
}
