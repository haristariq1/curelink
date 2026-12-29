import mongoose from 'mongoose';

// Name, email and password live in User. This holds the professional profile and schedule.
const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true, index: true },
    qualification: { type: String, required: true, trim: true },
    experienceYears: { type: Number, default: 0 },
    bio: { type: String, default: '', trim: true },

    workingDays: { type: [Number], required: true }, // 0 = Sunday ... 6 = Saturday
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    slotMinutes: { type: Number, required: true, default: 20 },
    daysOff: { type: [String], default: [] }, // "YYYY-MM-DD"

    // Removed doctors are hidden, not deleted, so old records keep their author.
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Doctor = mongoose.model('Doctor', doctorSchema);
