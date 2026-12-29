import { api, closeClinic, createDoctor, createUser, openClinic, placeAppointment, today, tomorrow } from './helpers/clinic.js';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Appointment } from '../src/models/Appointment.js';
import { addDays, weekdayOf } from '../src/utils/clinicTime.js';

before(openClinic);
after(closeClinic);

const book = (patient, doctor, time = '09:00', date = tomorrow) =>
  api.post('/api/appointments').set(patient.auth).send({ doctorId: doctor._id, date, time });

const slotAt = async (doctor, time, query = '') => {
  const { body } = await api.get(`/api/doctors/${doctor._id}/slots?date=${tomorrow}${query}`);
  return body.find((slot) => slot.time === time);
};

test('a booked slot is no longer offered', async () => {
  const { doctor } = await createDoctor();
  const response = await book(await createUser(), doctor);
  assert.equal(response.status, 201);
  assert.equal((await slotAt(doctor, '09:00')).available, false);
  assert.equal((await slotAt(doctor, '09:20')).available, true);
});

test('ten people booking one slot at the same moment: exactly one succeeds', async () => {
  const { doctor } = await createDoctor();
  const patients = await Promise.all(Array.from({ length: 10 }, () => createUser()));
  const responses = await Promise.all(patients.map((patient) => book(patient, doctor)));
  const statuses = responses.map((response) => response.status);
  assert.equal(statuses.filter((status) => status === 201).length, 1);
  assert.equal(statuses.filter((status) => status === 409).length, 9);
});

test('a patient cannot book two doctors at the same time', async () => {
  const patient = await createUser();
  const [first, second] = [await createDoctor(), await createDoctor()];
  await book(patient, first.doctor);
  const response = await book(patient, second.doctor);
  assert.equal(response.status, 409);
  assert.match(response.body.message, /already have an appointment/);
});

test('cancelling frees the slot', async () => {
  const { doctor } = await createDoctor();
  const [first, second] = [await createUser(), await createUser()];
  const { body } = await book(first, doctor);
  assert.equal((await api.patch(`/api/appointments/${body._id}/cancel`).set(first.auth)).status, 200);
  assert.equal((await book(second, doctor)).status, 201);
});

test('rescheduling moves the booking and frees the old slot', async () => {
  const { doctor } = await createDoctor();
  const patient = await createUser();
  const { body } = await book(patient, doctor);
  const response = await api
    .patch(`/api/appointments/${body._id}/reschedule`).set(patient.auth)
    .send({ date: tomorrow, time: '10:00' });
  assert.equal(response.status, 200);
  assert.equal(response.body.time, '10:00');
  assert.equal((await slotAt(doctor, '09:00')).available, true);
  assert.equal((await slotAt(doctor, '10:00')).available, false);
});

test('rescheduling onto a taken slot is refused and changes nothing', async () => {
  const { doctor } = await createDoctor();
  const [first, second] = [await createUser(), await createUser()];
  await book(first, doctor, '09:20');
  const { body } = await book(second, doctor, '09:00');
  const response = await api
    .patch(`/api/appointments/${body._id}/reschedule`).set(second.auth)
    .send({ date: tomorrow, time: '09:20' });
  assert.equal(response.status, 409);
  assert.equal((await Appointment.findById(body._id)).time, '09:00');
});

test('times outside the schedule, days off and past dates are refused', async () => {
  const dayOff = addDays(today, 3);
  const { doctor } = await createDoctor({ daysOff: [dayOff], workingDays: [weekdayOf(tomorrow), weekdayOf(dayOff)] });
  const patient = await createUser();
  assert.equal((await book(patient, doctor, '08:00')).status, 400);
  assert.equal((await book(patient, doctor, '09:10')).status, 400);
  assert.equal((await book(patient, doctor, '12:00')).status, 400);
  assert.equal((await book(patient, doctor, '09:00', dayOff)).status, 400);
  assert.equal((await book(patient, doctor, '09:00', addDays(today, 2))).status, 400);
  assert.equal((await book(patient, doctor, '09:00', addDays(today, -7))).status, 400);
  assert.equal((await book(patient, doctor, '09:00', '2026-02-31')).status, 400);
});

test('after the slot length changes, old bookings still block the time they cover', async () => {
  const { doctor } = await createDoctor({ slotMinutes: 30 });
  await placeAppointment((await createUser()).user, doctor, { date: tomorrow, time: '09:20', durationMinutes: 20 });
  assert.equal((await slotAt(doctor, '09:00')).available, false);
  assert.equal((await slotAt(doctor, '09:30')).available, false);
  assert.equal((await slotAt(doctor, '10:00')).available, true);
});

test('doctors can be found by name, department and free date', async () => {
  const { doctor, user, department } = await createDoctor({ startTime: '09:00', endTime: '09:20' });
  const ids = async (query) => (await api.get(`/api/doctors?${query}`)).body.map((item) => item._id);
  const id = String(doctor._id);

  assert.deepEqual(await ids(`department=${department._id}`), [id]);
  assert.ok((await ids(`search=${encodeURIComponent(user.name.toUpperCase())}`)).includes(id));
  assert.ok((await ids(`date=${tomorrow}`)).includes(id));
  await book(await createUser(), doctor); // the only slot
  assert.ok(!(await ids(`date=${tomorrow}`)).includes(id));
});
