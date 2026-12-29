import { client, withoutEmpty } from './client.js';

export const listDepartments = () => client.get('/departments');
export const saveDepartment = (id, details) =>
  id ? client.put(`/departments/${id}`, details) : client.post('/departments', details);
export const deleteDepartment = (id) => client.delete(`/departments/${id}`);

export const searchDoctors = (filters) => client.get('/doctors', { params: withoutEmpty(filters) });
export const getDoctor = (id) => client.get(`/doctors/${id}`);
export const getSlots = (doctorId, date, ignoreAppointment) =>
  client.get(`/doctors/${doctorId}/slots`, { params: withoutEmpty({ date, ignoreAppointment }) });

export const listAllDoctors = () => client.get('/doctors/all');
export const saveDoctor = (id, details) =>
  id ? client.put(`/doctors/${id}`, details) : client.post('/doctors', details);
export const removeDoctor = (id) => client.delete(`/doctors/${id}`);
export const restoreDoctor = (id) => client.post(`/doctors/${id}/restore`);

export const getReport = (range) => client.get('/reports', { params: range });
