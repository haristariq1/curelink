import {
  ALLOWED_PREVIOUS_STATUSES,
  ROLES,
  STATUS,
} from '../config/constants.js';
import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { AppError, isDuplicateKeyError } from '../utils/AppError.js';
import { addDays, clinicNow } from '../utils/clinicTime.js';
import {
  sendBookingConfirmation,
  sendCancellationNotice,
  sendInBackground,
  sendRescheduleNotice,
} from './notificationService.js';
import { queueChanged } from './queueService.js';
import { assertSlotIsFree } from './slotService.js';

const APPOINTMENT_DETAILS = [
  { path: 'patient', select: 'name phone email' },
  {
    path: 'doctor',
    select: 'user department qualification slotMinutes',
    populate: [
      { path: 'user', select: 'name' },
      { path: 'department', select: 'name' },
    ],
  },
];

// Which appointments a user is allowed to touch. Every query starts from this.
export function appointmentsVisibleTo(user, doctor) {
  if (user.role === ROLES.ADMIN) return {};
  if (user.role === ROLES.DOCTOR) return { doctor: doctor._id };
  return { patient: user._id };
}

export async function findAppointment(id, visibleFilter) {
  const appointment = await Appointment.findOne({ _id: id, ...visibleFilter }).populate(APPOINTMENT_DETAILS);
  if (!appointment) throw new AppError(404, 'Appointment not found.');
  return appointment;
}

export async function listAppointments(filter, { page, limit, sort }) {
  const direction = sort === 'newest' ? -1 : 1;
  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .sort({ date: direction, time: direction })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(APPOINTMENT_DETAILS)
      .lean(),
    Appointment.countDocuments(filter),
  ]);
  return { appointments, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

async function findActiveDoctor(doctorId) {
  const doctor = await Doctor.findOne({ _id: doctorId, isActive: true });
  if (!doctor) throw new AppError(404, 'Doctor not found.');
  return doctor;
}

// The unique indexes have the final say on who gets a slot.
function explainSlotConflict(error) {
  if (!isDuplicateKeyError(error)) return error;
  if (error.keyPattern?.patient) return new AppError(409, 'You already have an appointment at that time.');
  return new AppError(409, 'Someone just booked that time. Please choose another.');
}

// Bookings made less than a day ahead get a confirmation, so a reminder would only repeat it.
function reminderStateFor(date, time) {
  const now = clinicNow();
  const tomorrow = addDays(now.date, 1);
  const isWithinOneDay = date < tomorrow || (date === tomorrow && time <= now.time);
  return isWithinOneDay ? new Date() : null;
}

export async function bookAppointment(patientId, { doctorId, date, time, reason }) {
  const doctor = await findActiveDoctor(doctorId);
  await assertSlotIsFree(doctor, date, time);

  let appointment;
  try {
    appointment = await Appointment.create({
      patient: patientId,
      doctor: doctor._id,
      date,
      time,
      reason,
      durationMinutes: doctor.slotMinutes,
      reminderSentAt: reminderStateFor(date, time),
    });
  } catch (error) {
    throw explainSlotConflict(error);
  }

  sendInBackground(sendBookingConfirmation(appointment._id));
  await queueChanged(doctor._id, date);
  return appointment.populate(APPOINTMENT_DETAILS);
}

export async function rescheduleAppointment(id, visibleFilter, { date, time }) {
  const current = await findAppointment(id, visibleFilter);
  if (current.status !== STATUS.BOOKED) {
    throw new AppError(409, 'Only an appointment that has not started can be moved.');
  }
  const doctor = await findActiveDoctor(current.doctor._id);
  await assertSlotIsFree(doctor, date, time, current._id);

  let updated;
  try {
    updated = await Appointment.findOneAndUpdate(
      { _id: id, status: STATUS.BOOKED },
      {
        date,
        time,
        durationMinutes: doctor.slotMinutes,
        reminderSentAt: reminderStateFor(date, time),
        turnAlertSentAt: null,
      },
      { returnDocument: 'after' },
    ).populate(APPOINTMENT_DETAILS);
  } catch (error) {
    throw explainSlotConflict(error);
  }
  if (!updated) throw new AppError(409, 'This appointment has just changed. Please refresh.');

  sendInBackground(sendRescheduleNotice(id));
  await queueChanged(doctor._id, date);
  if (current.date !== date) await queueChanged(doctor._id, current.date);
  return updated;
}

function assertStatusFitsDate(newStatus, date) {
  const today = clinicNow().date;
  const mustBeToday = [STATUS.CHECKED_IN, STATUS.IN_CONSULTATION].includes(newStatus);
  if (mustBeToday && date !== today) throw new AppError(409, 'This appointment is not for today.');
  if (newStatus === STATUS.NO_SHOW && date > today) {
    throw new AppError(409, 'This appointment is still to come.');
  }
  if (newStatus === STATUS.CANCELLED && date < today) {
    throw new AppError(409, 'A past appointment cannot be cancelled.');
  }
}

export async function changeStatus(id, visibleFilter, newStatus) {
  const current = await findAppointment(id, visibleFilter);
  assertStatusFitsDate(newStatus, current.date);

  let updated;
  try {
    // Checking the old status inside the update keeps two quick clicks from clashing.
    updated = await Appointment.findOneAndUpdate(
      { _id: id, status: { $in: ALLOWED_PREVIOUS_STATUSES[newStatus] } },
      { status: newStatus, holdsSlot: newStatus !== STATUS.CANCELLED },
      { returnDocument: 'after' },
    ).populate(APPOINTMENT_DETAILS);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, 'Finish the current consultation before starting the next one.');
    }
    throw error;
  }
  if (!updated) {
    throw new AppError(409, `An appointment that is ${current.status} cannot become ${newStatus}.`);
  }

  if (newStatus === STATUS.CANCELLED) sendInBackground(sendCancellationNotice(id));
  await queueChanged(updated.doctor._id, updated.date);
  return updated;
}
