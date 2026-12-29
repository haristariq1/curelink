import { ROLES } from '../config/constants.js';
import { Appointment } from '../models/Appointment.js';
import { Department } from '../models/Department.js';
import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';

const countBy = (field) => [
  { $group: { _id: field, count: { $sum: 1 } } },
  { $project: { _id: 0, label: '$_id', count: 1 } },
];

export async function buildReport({ from, to }) {
  const [counts, doctors, departments, patientCount] = await Promise.all([
    Appointment.aggregate([
      { $match: { date: { $gte: from, $lte: to } } },
      {
        $facet: {
          byStatus: countBy('$status'),
          byDay: [...countBy('$date'), { $sort: { label: 1 } }],
          byDoctor: countBy('$doctor'),
        },
      },
    ]),
    Doctor.find().populate('user', 'name').lean(),
    Department.find().lean(),
    User.countDocuments({ role: ROLES.PATIENT, isActive: true }),
  ]);

  const { byStatus, byDay, byDoctor } = counts[0];
  const doctorById = new Map(doctors.map((doctor) => [String(doctor._id), doctor]));
  const departmentNames = new Map(departments.map(({ _id, name }) => [String(_id), name]));

  const departmentTotals = {};
  for (const { label, count } of byDoctor) {
    const departmentId = String(doctorById.get(String(label))?.department);
    const name = departmentNames.get(departmentId) ?? 'Removed department';
    departmentTotals[name] = (departmentTotals[name] ?? 0) + count;
  }

  const byMostFirst = (a, b) => b.count - a.count;
  return {
    totals: {
      appointments: byStatus.reduce((sum, { count }) => sum + count, 0),
      patients: patientCount,
      doctors: doctors.filter((doctor) => doctor.isActive).length,
      departments: departments.length,
    },
    byStatus: Object.fromEntries(byStatus.map(({ label, count }) => [label, count])),
    byDay,
    byDoctor: byDoctor
      .map(({ label, count }) => ({ label: doctorById.get(String(label))?.user.name ?? 'Unknown', count }))
      .sort(byMostFirst),
    byDepartment: Object.entries(departmentTotals)
      .map(([label, count]) => ({ label, count }))
      .sort(byMostFirst),
  };
}
