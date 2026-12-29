import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { ROLES } from '../config/constants.js';
import { env } from '../config/env.js';

// Slow on purpose, to resist password guessing. Tests create many users, so they use fewer rounds.
const HASH_ROUNDS = env.isTest ? 4 : 12;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.PATIENT },
    dateOfBirth: { type: String, default: '' },
    allergies: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    // Tokens issued before a password change stop working.
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, HASH_ROUNDS);
});

userSchema.methods.hasPassword = function hasPassword(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.toPublic = function toPublic() {
  const { _id, name, email, phone, role, dateOfBirth, allergies } = this;
  return { _id, name, email, phone, role, dateOfBirth, allergies };
};

export const User = mongoose.model('User', userSchema);
