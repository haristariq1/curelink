import { ACTIVE_STATUSES, STATUS } from '../config/constants.js';
import { Appointment } from '../models/Appointment.js';
import { sendReminder } from '../services/notificationService.js';
import { sendTurnAlerts } from '../services/queueService.js';
import { addDays, clinicNow } from '../utils/clinicTime.js';

const RUN_EVERY_MS = 5 * 60 * 1000;

// Reminds patients whose appointment is within the next 24 hours.
export async function sendDueReminders() {
  const now = clinicNow();
  const due = {
    status: STATUS.BOOKED,
    reminderSentAt: null,
    $or: [
      { date: now.date, time: { $gt: now.time } },
      { date: addDays(now.date, 1), time: { $lte: now.time } },
    ],
  };

  // Claim one at a time, so running two servers never sends a reminder twice.
  let appointment = await Appointment.findOneAndUpdate(due, { reminderSentAt: new Date() });
  while (appointment) {
    await sendReminder(appointment._id);
    appointment = await Appointment.findOneAndUpdate(due, { reminderSentAt: new Date() });
  }
}

async function sendAllTurnAlerts() {
  const doctorIds = await Appointment.distinct('doctor', {
    date: clinicNow().date,
    status: { $in: ACTIVE_STATUSES },
    turnAlertSentAt: null,
  });
  for (const doctorId of doctorIds) await sendTurnAlerts(doctorId);
}

export function startReminderJob() {
  const run = async () => {
    try {
      await sendDueReminders();
      await sendAllTurnAlerts();
    } catch (error) {
      console.error('Reminder job failed:', error.message);
    }
  };
  run();
  return setInterval(run, RUN_EVERY_MS);
}
