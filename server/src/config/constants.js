export const ROLES = { PATIENT: 'patient', DOCTOR: 'doctor', ADMIN: 'admin' };

export const STATUS = {
  BOOKED: 'booked',
  CHECKED_IN: 'checked-in',
  IN_CONSULTATION: 'in-consultation',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no-show',
};

// Appointments that are still waiting or being seen.
export const ACTIVE_STATUSES = [STATUS.BOOKED, STATUS.CHECKED_IN, STATUS.IN_CONSULTATION];

// For each new status: the statuses an appointment may move from.
export const ALLOWED_PREVIOUS_STATUSES = {
  [STATUS.CHECKED_IN]: [STATUS.BOOKED],
  [STATUS.IN_CONSULTATION]: [STATUS.CHECKED_IN],
  [STATUS.COMPLETED]: [STATUS.IN_CONSULTATION],
  [STATUS.NO_SHOW]: [STATUS.BOOKED, STATUS.CHECKED_IN],
  [STATUS.CANCELLED]: [STATUS.BOOKED, STATUS.CHECKED_IN],
};

export const MAX_BOOKING_DAYS_AHEAD = 60;

// "Your turn is near" is sent when the estimated wait drops to this.
export const TURN_ALERT_MINUTES = 30;

// "0300 1234567" is stored as "+923001234567", the format SMS needs.
export const PHONE_COUNTRY_CODE = '+92';
