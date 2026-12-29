import { ACTIVE_STATUSES, STATUS, TURN_ALERT_MINUTES } from '../config/constants.js';
import { Appointment } from '../models/Appointment.js';
import { emitQueueUpdated } from '../sockets/index.js';
import { clinicNow, toMinutes } from '../utils/clinicTime.js';
import { sendTurnAlert } from './notificationService.js';

// The patient being seen comes first, then everyone else by appointment time.
function byTurn(a, b) {
  const aIsInside = a.status === STATUS.IN_CONSULTATION;
  const bIsInside = b.status === STATUS.IN_CONSULTATION;
  if (aIsInside !== bIsInside) return aIsInside ? -1 : 1;
  return a.time.localeCompare(b.time);
}

// Returns [{ appointment, peopleAhead, estimatedWaitMinutes }] in order.
export async function getQueue(doctorId, date) {
  const appointments = await Appointment.find({
    doctor: doctorId,
    date,
    status: { $in: ACTIVE_STATUSES },
  }).lean();
  appointments.sort(byTurn);

  const now = clinicNow();
  let minutesAhead = 0;

  return appointments.map((appointment, index) => {
    // Nobody is seen before their booked time, even when the queue is empty.
    const minutesUntilSlot = date === now.date ? toMinutes(appointment.time) - toMinutes(now.time) : 0;
    const isInside = appointment.status === STATUS.IN_CONSULTATION;
    const estimatedWaitMinutes = isInside ? 0 : Math.max(minutesAhead, minutesUntilSlot, 0);
    minutesAhead += appointment.durationMinutes;
    return { appointment, peopleAhead: index, estimatedWaitMinutes };
  });
}

// What one patient may see: their own place, never other patients' details.
export async function getQueuePosition(appointment) {
  const queue = await getQueue(appointment.doctor._id ?? appointment.doctor, appointment.date);
  const entry = queue.find((item) => item.appointment._id.equals(appointment._id));
  const nowServing = queue.find((item) => item.appointment.status === STATUS.IN_CONSULTATION);

  return {
    status: appointment.status,
    isToday: appointment.date === clinicNow().date,
    isInQueue: Boolean(entry),
    peopleAhead: entry?.peopleAhead ?? 0,
    estimatedWaitMinutes: entry?.estimatedWaitMinutes ?? 0,
    nowServingTime: nowServing?.appointment.time ?? null,
  };
}

// Tells patients whose turn is near. Each patient is alerted once.
export async function sendTurnAlerts(doctorId) {
  const queue = await getQueue(doctorId, clinicNow().date);
  const dueEntries = queue.filter(
    ({ appointment, estimatedWaitMinutes }) =>
      appointment.status !== STATUS.IN_CONSULTATION &&
      !appointment.turnAlertSentAt &&
      estimatedWaitMinutes <= TURN_ALERT_MINUTES,
  );

  for (const { appointment, peopleAhead } of dueEntries) {
    // Marking first means two runs at the same time cannot both send.
    const claimed = await Appointment.findOneAndUpdate(
      { _id: appointment._id, turnAlertSentAt: null },
      { turnAlertSentAt: new Date() },
    );
    if (claimed) await sendTurnAlert(appointment._id, peopleAhead);
  }
}

// Call after anything that changes a doctor's queue.
export async function queueChanged(doctorId, date) {
  emitQueueUpdated(String(doctorId), date);
  if (date !== clinicNow().date) return;
  try {
    await sendTurnAlerts(doctorId);
  } catch (error) {
    // The change itself has succeeded; a failed alert must not undo that.
    console.error('Could not send turn alerts:', error.message);
  }
}
