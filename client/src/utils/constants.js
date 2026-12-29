export const ROLES = { PATIENT: 'patient', DOCTOR: 'doctor', ADMIN: 'admin' };

export const STATUS = {
  BOOKED: 'booked',
  CHECKED_IN: 'checked-in',
  IN_CONSULTATION: 'in-consultation',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no-show',
};

export const STATUS_LABELS = {
  [STATUS.BOOKED]: 'Booked',
  [STATUS.CHECKED_IN]: 'Checked in',
  [STATUS.IN_CONSULTATION]: 'With the doctor',
  [STATUS.COMPLETED]: 'Completed',
  [STATUS.CANCELLED]: 'Cancelled',
  [STATUS.NO_SHOW]: 'Did not come',
};

export const ACTIVE_STATUSES = [STATUS.BOOKED, STATUS.CHECKED_IN, STATUS.IN_CONSULTATION];

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MAX_BOOKING_DAYS_AHEAD = 60;
