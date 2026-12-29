import { api, closeClinic, createDoctor, createUser, openClinic, PASSWORD, placeAppointment, today, tomorrow } from './helpers/clinic.js';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { User } from '../src/models/User.js';

before(openClinic);
after(closeClinic);

const newPatient = { name: 'Sara Ali', email: 'Sara@Test.test', phone: '0300 123 4567', password: PASSWORD };
const doctorForm = (department, extra = {}) => ({
  name: 'Dr. New', email: 'new.doctor@test.test', phone: '03001234567', password: PASSWORD, department,
  qualification: 'MBBS', workingDays: [1, 2], startTime: '09:00', endTime: '12:00', slotMinutes: 20, ...extra,
});

test('registration always creates a patient and never returns the password', async () => {
  const response = await api.post('/api/auth/register').send({ ...newPatient, role: 'admin' });
  assert.equal(response.status, 201);
  assert.equal(response.body.user.role, 'patient');
  assert.equal(response.body.user.phone, '+923001234567');
  assert.ok(!JSON.stringify(response.body).includes('$2'));

  const stored = await User.findOne({ email: 'sara@test.test' }).select('+password');
  assert.notEqual(stored.password, PASSWORD);
  assert.equal((await api.post('/api/auth/register').send(newPatient)).status, 409);
});

test('login refuses a wrong password and database operators', async () => {
  const { user } = await createUser();
  const login = (body) => api.post('/api/auth/login').send(body);
  assert.equal((await login({ email: user.email, password: PASSWORD })).status, 200);
  assert.equal((await login({ email: user.email, password: 'wrong' })).status, 401);
  assert.equal((await login({ email: { $gt: '' }, password: PASSWORD })).status, 400);
});

test('changing the password logs out older sessions', async () => {
  const { auth } = await createUser();
  const response = await api.put('/api/auth/password').set(auth)
    .send({ currentPassword: PASSWORD, newPassword: 'Another@123' });
  assert.equal(response.status, 200);
  assert.equal((await api.get('/api/auth/me').set(auth)).status, 401);
  assert.equal((await api.get('/api/auth/me').set({ Authorization: `Bearer ${response.body.token}` })).status, 200);
});

test('each role is kept to its own area', async () => {
  const [patient, doctor] = [await createUser(), await createDoctor()];
  const report = `/api/reports?from=${today}&to=${today}`;
  assert.equal((await api.get('/api/appointments')).status, 401);
  assert.equal((await api.get(report).set(patient.auth)).status, 403);
  assert.equal((await api.get(report).set(doctor.auth)).status, 403);
  assert.equal((await api.get('/api/doctors/all').set(patient.auth)).status, 403);
  assert.equal((await api.post('/api/departments').set(doctor.auth).send({ name: 'Mine' })).status, 403);
});

test('patients and doctors cannot reach appointments that are not theirs', async () => {
  const [owner, other] = [await createUser(), await createUser()];
  const [theirDoctor, otherDoctor] = [await createDoctor(), await createDoctor()];
  const { _id } = await placeAppointment(owner.user, theirDoctor.doctor, { date: tomorrow });

  assert.equal((await api.get(`/api/appointments/${_id}`).set(other.auth)).status, 404);
  assert.equal((await api.patch(`/api/appointments/${_id}/cancel`).set(other.auth)).status, 404);
  assert.equal((await api.patch(`/api/appointments/${_id}/status`).set(otherDoctor.auth).send({ status: 'no-show' })).status, 404);
  assert.equal((await api.get(`/api/appointments?doctor=${theirDoctor.doctor._id}`).set(otherDoctor.auth)).body.total, 0);
  assert.equal((await api.get(`/api/records/patient/${owner.user._id}`).set(otherDoctor.auth)).status, 404);
  assert.equal((await api.get(`/api/records/patient/${owner.user._id}`).set(theirDoctor.auth)).status, 200);
});

test('a prescription is written during the consultation and reaches the patient', async () => {
  const [patient, clinic] = [await createUser(), await createDoctor()];
  const { _id } = await placeAppointment(patient.user, clinic.doctor);
  const save = (diagnosis) => api.put(`/api/appointments/${_id}/record`).set(clinic.auth)
    .send({ diagnosis, medicines: [{ name: 'Paracetamol', dosage: '500 mg' }] });
  const move = (status) => api.patch(`/api/appointments/${_id}/status`).set(clinic.auth).send({ status });

  assert.equal((await save('Flu')).status, 409);
  await move('checked-in');
  await move('in-consultation');
  assert.equal((await save('Flu')).status, 200);
  assert.equal((await save('Seasonal flu')).status, 200);

  const { body } = await api.get('/api/records/mine').set(patient.auth);
  assert.equal(body.length, 1);
  assert.equal(body[0].diagnosis, 'Seasonal flu');
  assert.equal(body[0].medicines[0].name, 'Paracetamol');
});

test('an admin manages doctors and departments without breaking records', async () => {
  const admin = await createUser('admin');
  const { body: department } = await api.post('/api/departments').set(admin.auth).send({ name: 'Neurology' });

  const created = await api.post('/api/doctors').set(admin.auth).send(doctorForm(department._id));
  assert.equal(created.status, 201);
  const doctorUrl = `/api/doctors/${created.body._id}`;
  const login = () => api.post('/api/auth/login').send({ email: 'new.doctor@test.test', password: PASSWORD });

  const badHours = doctorForm(department._id, { endTime: '08:00' });
  assert.equal((await api.put(doctorUrl).set(admin.auth).send(badHours)).status, 400);
  const edited = await api.put(doctorUrl).set(admin.auth).send(doctorForm(department._id, { slotMinutes: 30, password: '' }));
  assert.equal(edited.body.slotMinutes, 30);
  assert.equal((await login()).status, 200);

  assert.equal((await api.delete(`/api/departments/${department._id}`).set(admin.auth)).status, 409);

  const patient = await createUser();
  const appointment = await placeAppointment(patient.user, created.body, { date: tomorrow });
  assert.equal((await api.delete(doctorUrl).set(admin.auth)).status, 409);
  await api.patch(`/api/appointments/${appointment._id}/cancel`).set(admin.auth);
  assert.equal((await api.delete(doctorUrl).set(admin.auth)).status, 204);
  assert.equal((await api.get(doctorUrl)).status, 404);
  assert.equal((await login()).status, 401);

  await api.post(`${doctorUrl}/restore`).set(admin.auth);
  assert.equal((await login()).status, 200);
});

test('reports count appointments, and the public doctor list hides contact details', async () => {
  const admin = await createUser('admin');
  const { doctor } = await createDoctor();
  await placeAppointment((await createUser()).user, doctor, { date: '2020-01-01', status: 'completed' });
  const { body } = await api.get('/api/reports?from=2020-01-01&to=2020-01-31').set(admin.auth);
  assert.equal(body.totals.appointments, 1);
  assert.deepEqual(body.byStatus, { completed: 1 });
  assert.equal(body.byDepartment[0].count, 1);

  const publicDoctor = (await api.get(`/api/doctors/${doctor._id}`)).body;
  assert.equal(publicDoctor.user.email, undefined);
  assert.equal(publicDoctor.user.phone, undefined);
});
