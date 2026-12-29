// Fills an EMPTY database with demo data. It never deletes anything.
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { ROLES, STATUS } from '../config/constants.js';
import { env } from '../config/env.js';
import { Appointment } from '../models/Appointment.js';
import { Department } from '../models/Department.js';
import { Doctor } from '../models/Doctor.js';
import { MedicalRecord } from '../models/MedicalRecord.js';
import { User } from '../models/User.js';
import { addDays, clinicNow, toMinutes, toTime } from '../utils/clinicTime.js';

const DEMO_PASSWORD = 'Demo@1234';
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];

const departments = [
  { name: 'General Medicine', description: 'Fever, infections, check-ups and everyday health.' },
  { name: 'Cardiology', description: 'Heart, blood pressure and circulation.' },
  { name: 'Pediatrics', description: 'Care for babies, children and teenagers.' },
  { name: 'Dermatology', description: 'Skin, hair and nails.' },
];

const doctors = [
  { name: 'Dr. Ayesha Khan', email: 'doctor@curelink.test', department: 'General Medicine', qualification: 'MBBS, FCPS (Medicine)', experienceYears: 12, bio: 'Sees adults for general illness, diabetes and blood pressure.', workingDays: EVERY_DAY, startTime: '09:00', endTime: '23:40', slotMinutes: 20 },
  { name: 'Dr. Bilal Ahmed', email: 'bilal@curelink.test', department: 'Cardiology', qualification: 'MBBS, FCPS (Cardiology)', experienceYears: 18, bio: 'Heart disease, chest pain and long-term blood pressure care.', workingDays: WEEKDAYS, startTime: '10:00', endTime: '16:00', slotMinutes: 30 },
  { name: 'Dr. Sana Malik', email: 'sana@curelink.test', department: 'Pediatrics', qualification: 'MBBS, DCH', experienceYears: 8, bio: 'Child growth, vaccination and common childhood illness.', workingDays: [1, 2, 3, 4, 5, 6], startTime: '09:00', endTime: '14:00', slotMinutes: 15 },
  { name: 'Dr. Omar Farooq', email: 'omar@curelink.test', department: 'Dermatology', qualification: 'MBBS, MCPS (Dermatology)', experienceYears: 10, bio: 'Acne, eczema and skin allergies.', workingDays: [1, 3, 5], startTime: '14:00', endTime: '19:00', slotMinutes: 20 },
];

const patients = [
  { name: 'Ali Raza', email: 'patient@curelink.test', dateOfBirth: '1994-05-12', allergies: 'Penicillin' },
  { name: 'Fatima Noor', email: 'fatima@curelink.test', dateOfBirth: '1988-11-03' },
  { name: 'Hassan Iqbal', email: 'hassan@curelink.test', dateOfBirth: '1979-02-20' },
  { name: 'Zainab Sheikh', email: 'zainab@curelink.test', dateOfBirth: '2001-08-30' },
];

const createUser = (person, role, index) =>
  User.create({ ...person, role, phone: `+92300000${role.length}${String(index).padStart(3, '0')}`, password: DEMO_PASSWORD });

async function seed() {
  const createdDepartments = await Department.create(departments);
  const departmentId = Object.fromEntries(createdDepartments.map(({ name, _id }) => [name, _id]));

  await createUser({ name: 'Clinic Admin', email: 'admin@curelink.test' }, ROLES.ADMIN, 1);
  const [ali, ...otherPatients] = await Promise.all(
    patients.map((patient, index) => createUser(patient, ROLES.PATIENT, index)),
  );
  const createdDoctors = await Promise.all(
    doctors.map(async ({ name, email, department, ...profile }, index) => {
      const user = await createUser({ name, email }, ROLES.DOCTOR, index);
      return Doctor.create({ ...profile, user: user._id, department: departmentId[department] });
    }),
  );

  const [ayesha, bilal] = createdDoctors;
  const today = clinicNow().date;
  const book = (patient, doctor, date, time, status, reason) =>
    Appointment.create({
      patient: patient._id, doctor: doctor._id, date, time, status, reason,
      durationMinutes: doctor.slotMinutes, reminderSentAt: new Date(),
    });

  // Today's queue starts at the next free slot, so the live queue is worth opening right away.
  const length = ayesha.slotMinutes;
  const dayStart = toMinutes(ayesha.startTime);
  const lastStart = toMinutes(ayesha.endTime) - 4 * length;
  const nextSlot = Math.ceil((toMinutes(clinicNow().time) - dayStart) / length) * length + dayStart;
  const firstStart = Math.min(Math.max(nextSlot, dayStart), lastStart);
  const [fatima, hassan, zainab] = otherPatients;
  await book(fatima, ayesha, today, toTime(firstStart), STATUS.CHECKED_IN, 'Fever and sore throat');
  await book(hassan, ayesha, today, toTime(firstStart + length), STATUS.CHECKED_IN, 'Diabetes follow-up');
  await book(ali, ayesha, today, toTime(firstStart + 2 * length), STATUS.BOOKED, 'Headaches for a week');
  await book(zainab, ayesha, today, toTime(firstStart + 3 * length), STATUS.BOOKED, 'Routine check-up');

  // A little history, so reports and medical records are not empty.
  const history = [
    [ali, ayesha, -20, '09:20', 'Seasonal flu', [{ name: 'Paracetamol', dosage: '500 mg', frequency: 'Every 8 hours', duration: '5 days' }]],
    [ali, bilal, -9, '10:30', 'Mildly raised blood pressure', [{ name: 'Amlodipine', dosage: '5 mg', frequency: 'Once a day', duration: '30 days' }]],
    [fatima, ayesha, -6, '11:00', 'Vitamin D deficiency', [{ name: 'Cholecalciferol', dosage: '2000 IU', frequency: 'Once a day', duration: '60 days' }]],
    [hassan, ayesha, -3, '09:40', 'Type 2 diabetes, stable', []],
  ];
  for (const [patient, doctor, daysFromToday, time, diagnosis, medicines] of history) {
    const date = addDays(today, daysFromToday);
    const appointment = await book(patient, doctor, date, time, STATUS.COMPLETED, 'Consultation');
    await MedicalRecord.create({
      appointment: appointment._id, patient: patient._id, doctor: doctor._id, date, diagnosis,
      notes: 'Rest, drink plenty of water and come back if it does not improve.', medicines,
    });
  }
  await book(zainab, ayesha, addDays(today, -2), '10:00', STATUS.NO_SHOW, 'Check-up');
}

if (env.isProduction) {
  console.error('Demo data has a public password, so it cannot be added in production.');
  process.exit(1);
}

await connectDatabase();
if (await User.exists({})) {
  console.log('The database already has users, so nothing was changed.');
} else {
  await seed();
  console.log(`Demo data added. Every demo account uses the password ${DEMO_PASSWORD}`);
  console.log('  patient@curelink.test   doctor@curelink.test   admin@curelink.test');
}
await disconnectDatabase();
