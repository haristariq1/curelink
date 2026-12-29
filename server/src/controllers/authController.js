import { ROLES } from '../config/constants.js';
import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { createToken } from '../utils/token.js';

// Doctors also get the id of their doctor profile, which the live queue needs.
async function profileOf(user) {
  if (user.role !== ROLES.DOCTOR) return user.toPublic();
  const doctor = await Doctor.exists({ user: user._id });
  return { ...user.toPublic(), doctorId: doctor?._id };
}

const sessionFor = async (user) => ({ token: createToken(user), user: await profileOf(user) });

// Public registration always creates a patient. Only an admin can add doctors.
export async function register(req, res) {
  const user = await User.create(req.body);
  res.status(201).json(await sessionFor(user));
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email, isActive: true }).select('+password');
  if (!user || !(await user.hasPassword(password))) {
    throw new AppError(401, 'The email or password is not correct.');
  }
  res.json(await sessionFor(user));
}

export async function getProfile(req, res) {
  res.json(await profileOf(req.user));
}

export async function updateProfile(req, res) {
  req.user.set(req.body);
  await req.user.save();
  res.json(await profileOf(req.user));
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.hasPassword(req.body.currentPassword))) {
    throw new AppError(400, 'Your current password is not correct.');
  }
  user.set({ password: req.body.newPassword, tokenVersion: user.tokenVersion + 1 });
  await user.save();
  res.json(await sessionFor(user));
}
