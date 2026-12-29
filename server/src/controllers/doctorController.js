import * as doctorService from '../services/doctorService.js';
import { getSlots } from '../services/slotService.js';

export async function searchDoctors(req, res) {
  res.json(await doctorService.searchDoctors(req.filters));
}

export async function getDoctor(req, res) {
  res.json(await doctorService.findPublicDoctor(req.params.id));
}

export async function getDoctorSlots(req, res) {
  const doctor = await doctorService.findPublicDoctor(req.params.id);
  res.json(await getSlots(doctor, req.filters.date, req.filters.ignoreAppointment));
}

export async function listAllDoctors(req, res) {
  res.json(await doctorService.listAllDoctors());
}

export async function createDoctor(req, res) {
  res.status(201).json(await doctorService.createDoctor(req.body));
}

export async function updateDoctor(req, res) {
  res.json(await doctorService.updateDoctor(req.params.id, req.body));
}

export async function removeDoctor(req, res) {
  await doctorService.removeDoctor(req.params.id);
  res.status(204).end();
}

export async function restoreDoctor(req, res) {
  await doctorService.setDoctorActive(req.params.id, true);
  res.status(204).end();
}
