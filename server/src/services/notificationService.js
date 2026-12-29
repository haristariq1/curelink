import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { Appointment } from '../models/Appointment.js';

const emailTransport = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

// Twilio is a large package, so it is loaded only when it is configured.
async function createSmsClient() {
  if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.TWILIO_FROM) return null;
  const { default: twilio } = await import('twilio');
  return twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
}
const smsClientPromise = createSmsClient();

function printInDevelopment(channel, to, text) {
  if (env.NODE_ENV === 'development') console.log(`[${channel} not configured] To ${to}: ${text}`);
}

async function sendEmail(to, subject, text) {
  if (!emailTransport) return printInDevelopment('email', to, text);
  return emailTransport.sendMail({ from: env.EMAIL_FROM, to, subject, text });
}

async function sendSms(to, text) {
  if (!to) return undefined;
  const smsClient = await smsClientPromise;
  if (!smsClient) return printInDevelopment('SMS', to, text);
  return smsClient.messages.create({ from: env.TWILIO_FROM, to, body: text });
}

async function notifyPatient(appointmentId, subject, buildText) {
  const appointment = await Appointment.findById(appointmentId)
    .populate('patient', 'name email phone')
    .populate({ path: 'doctor', select: 'user', populate: { path: 'user', select: 'name' } })
    .lean();
  if (!appointment?.patient) return;

  const { patient, doctor, date, time } = appointment;
  const text = `Hello ${patient.name}, ${buildText({ doctor: doctor.user.name, date, time })}`;

  const results = await Promise.allSettled([
    sendEmail(patient.email, subject, text),
    sendSms(patient.phone, `CureLink: ${text}`),
  ]);
  results
    .filter((result) => result.status === 'rejected')
    .forEach((result) => console.error('Notification failed:', result.reason.message));
}

export const sendBookingConfirmation = (appointmentId) =>
  notifyPatient(
    appointmentId,
    'Your appointment is booked',
    ({ doctor, date, time }) => `your appointment with ${doctor} is booked for ${date} at ${time}.`,
  );

export const sendRescheduleNotice = (appointmentId) =>
  notifyPatient(
    appointmentId,
    'Your appointment has moved',
    ({ doctor, date, time }) => `your appointment with ${doctor} is now on ${date} at ${time}.`,
  );

export const sendCancellationNotice = (appointmentId) =>
  notifyPatient(
    appointmentId,
    'Your appointment is cancelled',
    ({ doctor, date, time }) => `your appointment with ${doctor} on ${date} at ${time} is cancelled.`,
  );

export const sendReminder = (appointmentId) =>
  notifyPatient(
    appointmentId,
    'Appointment reminder',
    ({ doctor, date, time }) => `a reminder that you see ${doctor} on ${date} at ${time}.`,
  );

export const sendTurnAlert = (appointmentId, peopleAhead) =>
  notifyPatient(appointmentId, 'Your turn is near', ({ doctor, time }) => {
    const ahead = peopleAhead === 0 ? 'You are next.' : `People ahead of you: ${peopleAhead}.`;
    return `your ${time} turn with ${doctor} is near. ${ahead} Please come to the clinic.`;
  });

// Sends without making the user wait for the email or SMS service.
export function sendInBackground(promise) {
  promise.catch((error) => console.error('Notification failed:', error.message));
}
