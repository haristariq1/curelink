import { ACTIVE_STATUSES, ROLES } from '../config/constants.js';
import { Appointment } from '../models/Appointment.js';
import { Department } from '../models/Department.js';
import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { clinicNow } from '../utils/clinicTime.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { filterDoctorsAvailableOn } from './slotService.js';

const PUBLIC_DETAILS = [
  { path: 'user', select: 'name' },
  { path: 'department', select: 'name' },
];
const ADMIN_DETAILS = [
  { path: 'user', select: 'name email phone' },
  { path: 'department', select: 'name' },
];

export async function searchDoctors({ department, search, date }) {
  const filter = { isActive: true };
  if (department) filter.department = department;
  if (search) {
    const users = await User.find({
      role: ROLES.DOCTOR,
      name: { $regex: escapeRegex(search), $options: 'i' },
    }).distinct('_id');
    filter.user = { $in: users };
  }

  const doctors = await Doctor.find(filter).populate(PUBLIC_DETAILS).lean();
  const matches = date ? await filterDoctorsAvailableOn(doctors, date) : doctors;
  return matches.sort((a, b) => a.user.name.localeCompare(b.user.name));
}

export async function findPublicDoctor(id) {
  const doctor = await Doctor.findOne({ _id: id, isActive: true }).populate(PUBLIC_DETAILS).lean();
  if (!doctor) throw new AppError(404, 'Doctor not found.');
  return doctor;
}

export function listAllDoctors() {
  return Doctor.find().sort({ isActive: -1, createdAt: 1 }).populate(ADMIN_DETAILS).lean();
}

async function assertDepartmentExists(id) {
  if (!(await Department.exists({ _id: id }))) throw new AppError(400, 'Choose an existing department.');
}

export async function createDoctor({ name, email, phone, password, ...profile }) {
  await assertDepartmentExists(profile.department);
  const user = await User.create({ name, email, phone, password, role: ROLES.DOCTOR });
  try {
    const doctor = await Doctor.create({ ...profile, user: user._id });
    return await doctor.populate(ADMIN_DETAILS);
  } catch (error) {
    await user.deleteOne(); // Do not leave a login without a profile.
    throw error;
  }
}

export async function updateDoctor(id, { name, email, phone, password, ...profile }) {
  const doctor = await Doctor.findById(id);
  if (!doctor) throw new AppError(404, 'Doctor not found.');
  await assertDepartmentExists(profile.department);

  const user = await User.findById(doctor.user).select('+password');
  user.set({ name, email, phone });
  if (password) user.set({ password, tokenVersion: user.tokenVersion + 1 });
  await user.save();

  doctor.set(profile);
  await doctor.save();
  return doctor.populate(ADMIN_DETAILS);
}

export async function removeDoctor(id) {
  const upcoming = await Appointment.countDocuments({
    doctor: id,
    date: { $gte: clinicNow().date },
    status: { $in: ACTIVE_STATUSES },
  });
  if (upcoming > 0) {
    throw new AppError(409, `This doctor still has ${upcoming} upcoming appointment(s). Cancel them first.`);
  }
  await setDoctorActive(id, false);
}

export async function setDoctorActive(id, isActive) {
  const doctor = await Doctor.findByIdAndUpdate(id, { isActive });
  if (!doctor) throw new AppError(404, 'Doctor not found.');
  await User.updateOne({ _id: doctor.user }, { isActive });
}
