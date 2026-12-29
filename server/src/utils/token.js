import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

export function createToken(user) {
  return jwt.sign({ id: user._id, version: user.tokenVersion }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

// Returns the user, or null when the token is missing, expired or no longer valid.
export async function findUserByToken(token) {
  if (typeof token !== 'string') return null;
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
  return User.findOne({ _id: payload.id, isActive: true, tokenVersion: payload.version });
}
