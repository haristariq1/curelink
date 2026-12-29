import { client, withoutEmpty } from './client.js';

export const listAppointments = (filters) => client.get('/appointments', { params: withoutEmpty(filters) });
export const getAppointment = (id) => client.get(`/appointments/${id}`);
export const getQueueStatus = (id) => client.get(`/appointments/${id}/queue`);
export const bookAppointment = (details) => client.post('/appointments', details);
export const rescheduleAppointment = (id, slot) => client.patch(`/appointments/${id}/reschedule`, slot);
export const cancelAppointment = (id) => client.patch(`/appointments/${id}/cancel`);
export const changeStatus = (id, status) => client.patch(`/appointments/${id}/status`, { status });

export const saveRecord = (id, record) => client.put(`/appointments/${id}/record`, record);
export const listMyRecords = () => client.get('/records/mine');
export const getPatientHistory = (patientId) => client.get(`/records/patient/${patientId}`);
