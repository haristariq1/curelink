import { ROLES } from '../config/constants.js';
import { Doctor } from '../models/Doctor.js';
import { AppError } from '../utils/AppError.js';
import { findUserByToken } from '../utils/token.js';

export async function requireLogin(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  const user = await findUserByToken(token);
  if (!user) throw new AppError(401, 'Please log in.');

  req.user = user;
  if (user.role === ROLES.DOCTOR) req.doctor = await Doctor.findOne({ user: user._id });
  next();
}

export const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new AppError(403, 'You do not have access to this.');
  next();
};
