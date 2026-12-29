import mongoose from 'mongoose';
import { STATUS } from '../config/constants.js';

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    durationMinutes: { type: Number, required: true },
    reason: { type: String, default: '', trim: true },
    status: { type: String, enum: Object.values(STATUS), default: STATUS.BOOKED },

    // False once cancelled, which frees the slot for someone else.
    holdsSlot: { type: Boolean, default: true },

    reminderSentAt: Date,
    turnAlertSentAt: Date,
  },
  { timestamps: true },
);

// The database itself refuses a second booking of the same slot, even when two
// people press "Book" at the same moment.
appointmentSchema.index(
  { doctor: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { holdsSlot: true } },
);

// A patient cannot be in two places at once.
appointmentSchema.index(
  { patient: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { holdsSlot: true } },
);

// A doctor sees one patient at a time.
appointmentSchema.index(
  { doctor: 1, date: 1 },
  { unique: true, partialFilterExpression: { status: STATUS.IN_CONSULTATION }, name: 'one_consultation_at_a_time' },
);

// These keep everyday lists and queues fast.
appointmentSchema.index({ doctor: 1, date: 1, status: 1 });
appointmentSchema.index({ patient: 1, date: -1, time: -1 });
appointmentSchema.index({ date: 1, status: 1 });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
