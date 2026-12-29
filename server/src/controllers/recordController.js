import { STATUS } from '../config/constants.js';
import { Appointment } from '../models/Appointment.js';
import { MedicalRecord } from '../models/MedicalRecord.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

function findRecords(patientId) {
  return MedicalRecord.find({ patient: patientId })
    .sort({ date: -1, createdAt: -1 })
    .populate({
      path: 'doctor',
      select: 'user department qualification',
      populate: [
        { path: 'user', select: 'name' },
        { path: 'department', select: 'name' },
      ],
    })
    .lean();
}

export async function listMyRecords(req, res) {
  res.json(await findRecords(req.user._id));
}

// A doctor may read the history of a patient who has an appointment with them.
export async function getPatientHistory(req, res) {
  const patientId = req.params.id;
  const isTheirPatient = await Appointment.exists({
    patient: patientId,
    doctor: req.doctor._id,
    status: { $ne: STATUS.CANCELLED },
  });
  if (!isTheirPatient) throw new AppError(404, 'Patient not found.');

  const [patient, records] = await Promise.all([
    User.findById(patientId).select('name email phone dateOfBirth allergies').lean(),
    findRecords(patientId),
  ]);
  res.json({ patient, records });
}

export async function saveRecord(req, res) {
  const appointment = await Appointment.findOne({ _id: req.params.id, doctor: req.doctor._id });
  if (!appointment) throw new AppError(404, 'Appointment not found.');
  if (![STATUS.IN_CONSULTATION, STATUS.COMPLETED].includes(appointment.status)) {
    throw new AppError(409, 'Start the consultation before writing a prescription.');
  }

  const { patient, doctor, date } = appointment;
  const record = await MedicalRecord.findOneAndUpdate(
    { appointment: appointment._id },
    { ...req.body, patient, doctor, date },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );
  res.json(record);
}
