import { MAX_BOOKING_DAYS_AHEAD } from '../config/constants.js';
import { Appointment } from '../models/Appointment.js';
import { AppError } from '../utils/AppError.js';
import { addDays, clinicNow, toMinutes, toTime, weekdayOf } from '../utils/clinicTime.js';

function worksOn(doctor, date) {
  return doctor.workingDays.includes(weekdayOf(date)) && !doctor.daysOff.includes(date);
}

function overlaps(startA, lengthA, startB, lengthB) {
  return startA < startB + lengthB && startB < startA + lengthA;
}

// Turns a doctor's schedule into [{ time, available }] for one day.
// takenAppointments: that doctor's appointments that hold a slot on that date.
export function buildSlots(doctor, date, takenAppointments) {
  const now = clinicNow();
  const isBookableDate = date >= now.date && date <= addDays(now.date, MAX_BOOKING_DAYS_AHEAD);
  if (!isBookableDate || !worksOn(doctor, date)) return [];

  const slots = [];
  const length = doctor.slotMinutes;
  const dayEnd = toMinutes(doctor.endTime);

  for (let start = toMinutes(doctor.startTime); start + length <= dayEnd; start += length) {
    const time = toTime(start);
    const isPast = date === now.date && time <= now.time;
    // Compare whole periods, because the slot length may have changed since a booking was made.
    const isTaken = takenAppointments.some((appointment) =>
      overlaps(start, length, toMinutes(appointment.time), appointment.durationMinutes),
    );
    slots.push({ time, available: !isPast && !isTaken });
  }
  return slots;
}

// ignoreAppointmentId: when rescheduling, the patient's own booking must not block them.
export async function getSlots(doctor, date, ignoreAppointmentId = null) {
  const taken = await Appointment.find({
    doctor: doctor._id,
    date,
    holdsSlot: true,
    _id: { $ne: ignoreAppointmentId },
  })
    .select('time durationMinutes')
    .lean();
  return buildSlots(doctor, date, taken);
}

export async function assertSlotIsFree(doctor, date, time, ignoreAppointmentId) {
  const slots = await getSlots(doctor, date, ignoreAppointmentId);
  const slot = slots.find((candidate) => candidate.time === time);
  if (!slot) throw new AppError(400, 'The doctor does not see patients at that time.');
  if (!slot.available) throw new AppError(409, 'That time is no longer available. Please choose another.');
}

// Keeps only the doctors who still have a free slot on the date.
export async function filterDoctorsAvailableOn(doctors, date) {
  const taken = await Appointment.find({
    doctor: { $in: doctors.map((doctor) => doctor._id) },
    date,
    holdsSlot: true,
  })
    .select('doctor time durationMinutes')
    .lean();

  return doctors.filter((doctor) => {
    const takenByDoctor = taken.filter((appointment) => appointment.doctor.equals(doctor._id));
    return buildSlots(doctor, date, takenByDoctor).some((slot) => slot.available);
  });
}
