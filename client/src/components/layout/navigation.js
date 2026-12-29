import { ROLES } from '../../utils/constants.js';

const FIND_DOCTORS = { to: '/doctors', label: 'Find a doctor' };

const LINKS = {
  guest: [FIND_DOCTORS],
  [ROLES.PATIENT]: [
    { to: '/appointments', label: 'My appointments' },
    FIND_DOCTORS,
    { to: '/prescriptions', label: 'Prescriptions' },
  ],
  [ROLES.DOCTOR]: [
    { to: '/doctor/today', label: 'Today' },
    { to: '/doctor/week', label: 'Week' },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin/reports', label: 'Reports' },
    { to: '/admin/appointments', label: 'Appointments' },
    { to: '/admin/doctors', label: 'Doctors' },
    { to: '/admin/departments', label: 'Departments' },
  ],
};

export const linksFor = (user) => LINKS[user?.role ?? 'guest'];

// Where each role lands after logging in.
export const homeFor = (user) => (user ? LINKS[user.role][0].to : '/');
