import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dosage: { type: String, default: '', trim: true },
    frequency: { type: String, default: '', trim: true },
    duration: { type: String, default: '', trim: true },
  },
  { _id: false },
);

// The diagnosis and prescription from one appointment.
const medicalRecordSchema = new mongoose.Schema(
  {
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: String, required: true },
    diagnosis: { type: String, required: true, trim: true },
    notes: { type: String, default: '', trim: true },
    medicines: { type: [medicineSchema], default: [] },
  },
  { timestamps: true },
);

export const MedicalRecord = mongoose.model('MedicalRecord', medicalRecordSchema);
