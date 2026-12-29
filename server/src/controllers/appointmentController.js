import { ROLES, STATUS } from '../config/constants.js';
import * as appointmentService from '../services/appointmentService.js';
import { getQueuePosition } from '../services/queueService.js';

const visibleTo = (req) => appointmentService.appointmentsVisibleTo(req.user, req.doctor);

export async function bookAppointment(req, res) {
  res.status(201).json(await appointmentService.bookAppointment(req.user._id, req.body));
}

export async function listAppointments(req, res) {
  const { from, to, status, doctor, ...paging } = req.filters;
  const filter = {};
  if (from || to) filter.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  if (status) filter.status = status;
  if (doctor && req.user.role === ROLES.ADMIN) filter.doctor = doctor;

  // visibleTo comes last so that no filter can widen what the user may see.
  res.json(await appointmentService.listAppointments({ ...filter, ...visibleTo(req) }, paging));
}

export async function getAppointment(req, res) {
  res.json(await appointmentService.findAppointment(req.params.id, visibleTo(req)));
}

export async function getQueueStatus(req, res) {
  const appointment = await appointmentService.findAppointment(req.params.id, visibleTo(req));
  res.json(await getQueuePosition(appointment));
}

export async function rescheduleAppointment(req, res) {
  res.json(await appointmentService.rescheduleAppointment(req.params.id, visibleTo(req), req.body));
}

export async function cancelAppointment(req, res) {
  res.json(await appointmentService.changeStatus(req.params.id, visibleTo(req), STATUS.CANCELLED));
}

export async function changeStatus(req, res) {
  res.json(await appointmentService.changeStatus(req.params.id, visibleTo(req), req.body.status));
}
