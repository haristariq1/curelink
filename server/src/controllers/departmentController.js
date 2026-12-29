import { Department } from '../models/Department.js';
import { Doctor } from '../models/Doctor.js';
import { AppError } from '../utils/AppError.js';

export async function listDepartments(req, res) {
  res.json(await Department.find().sort({ name: 1 }).lean());
}

export async function createDepartment(req, res) {
  res.status(201).json(await Department.create(req.body));
}

export async function updateDepartment(req, res) {
  const department = await Department.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
  if (!department) throw new AppError(404, 'Department not found.');
  res.json(department);
}

export async function deleteDepartment(req, res) {
  const doctorCount = await Doctor.countDocuments({ department: req.params.id });
  if (doctorCount > 0) {
    throw new AppError(409, `${doctorCount} doctor(s) belong to this department. Move them first.`);
  }
  const department = await Department.findByIdAndDelete(req.params.id);
  if (!department) throw new AppError(404, 'Department not found.');
  res.status(204).end();
}
