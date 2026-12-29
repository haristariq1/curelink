import { api, closeClinic, createDoctor, createUser, openClinic, placeAppointment, today, tomorrow } from './helpers/clinic.js';
import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, test } from 'node:test';
import { io as connect } from 'socket.io-client';
import { app } from '../src/app.js';
import { sendDueReminders } from '../src/jobs/reminderJob.js';
import { Appointment } from '../src/models/Appointment.js';
import { startSockets } from '../src/sockets/index.js';
import { clinicNow } from '../src/utils/clinicTime.js';

before(openClinic);
after(closeClinic);

const setStatus = (id, auth, status) => api.patch(`/api/appointments/${id}/status`).set(auth).send({ status });
const queueOf = async (id, auth) => (await api.get(`/api/appointments/${id}/queue`).set(auth)).body;

async function clinicWithThreePatients() {
  const clinic = await createDoctor();
  const patients = await Promise.all([createUser(), createUser(), createUser()]);
  const appointments = await Promise.all(
    ['00:00', '00:20', '00:40'].map((time, index) => placeAppointment(patients[index].user, clinic.doctor, { time })),
  );
  return { ...clinic, patients, ids: appointments.map(({ _id }) => _id) };
}

test('the queue moves forward as the doctor sees patients', async () => {
  const { auth, patients, ids } = await clinicWithThreePatients();
  assert.equal((await queueOf(ids[2], patients[2].auth)).peopleAhead, 2);

  await setStatus(ids[0], auth, 'checked-in');
  await setStatus(ids[0], auth, 'in-consultation');
  assert.equal((await queueOf(ids[2], patients[2].auth)).nowServingTime, '00:00');

  await setStatus(ids[0], auth, 'completed');
  assert.equal((await queueOf(ids[2], patients[2].auth)).peopleAhead, 1);
  assert.equal((await queueOf(ids[0], patients[0].auth)).isInQueue, false);
});

test('a patient sees only their own place in the queue', async () => {
  const { patients, ids } = await clinicWithThreePatients();
  assert.deepEqual(Object.keys(await queueOf(ids[1], patients[1].auth)).sort(), [
    'estimatedWaitMinutes', 'isInQueue', 'isToday', 'nowServingTime', 'peopleAhead', 'status',
  ]);
  const other = await api.get(`/api/appointments/${ids[1]}/queue`).set(patients[2].auth);
  assert.equal(other.status, 404);
});

test('a doctor can see only one patient at a time', async () => {
  const { auth, ids } = await clinicWithThreePatients();
  for (const id of ids.slice(0, 2)) await setStatus(id, auth, 'checked-in');
  assert.equal((await setStatus(ids[0], auth, 'in-consultation')).status, 200);
  assert.equal((await setStatus(ids[1], auth, 'in-consultation')).status, 409);
});

test('steps cannot be skipped, and only today can be checked in', async () => {
  const { auth, doctor, ids } = await clinicWithThreePatients();
  assert.equal((await setStatus(ids[0], auth, 'completed')).status, 409);
  const future = await placeAppointment((await createUser()).user, doctor, { date: tomorrow });
  assert.equal((await setStatus(future._id, auth, 'checked-in')).status, 409);
  assert.equal((await setStatus(future._id, auth, 'no-show')).status, 409);
});

test('a near turn is alerted once; a reminder is sent once', async () => {
  const { auth, doctor, ids } = await clinicWithThreePatients();
  await setStatus(ids[0], auth, 'checked-in');
  const alerted = await Appointment.findById(ids[1]);
  assert.ok(alerted.turnAlertSentAt);
  await setStatus(ids[0], auth, 'in-consultation');
  assert.deepEqual((await Appointment.findById(ids[1])).turnAlertSentAt, alerted.turnAlertSentAt);

  const dueTomorrow = await placeAppointment((await createUser()).user, doctor, { date: tomorrow, time: clinicNow().time });
  await sendDueReminders();
  assert.ok((await Appointment.findById(dueTomorrow._id)).reminderSentAt);
});

test('browsers hear about queue changes over the socket, and must be logged in', async () => {
  const server = http.createServer(app);
  const io = startSockets(server);
  await new Promise((resolve) => server.listen(0, resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const { auth, doctor, patients, ids } = await clinicWithThreePatients();

  const stranger = connect(url, { reconnection: false });
  const refusal = await new Promise((resolve) => stranger.on('connect_error', resolve));
  assert.equal(refusal.message, 'Please log in.');

  const socket = connect(url, { auth: { token: patients[0].auth.Authorization.slice(7) } });
  await new Promise((resolve) => socket.on('connect', resolve));
  socket.emit('queue:join', { doctorId: String(doctor._id), date: today });
  const update = new Promise((resolve) => socket.on('queue:updated', resolve));
  await new Promise((resolve) => setTimeout(resolve, 50));
  await setStatus(ids[0], auth, 'checked-in');
  assert.deepEqual(await update, { doctorId: String(doctor._id), date: today });

  socket.close();
  await io.close();
});
