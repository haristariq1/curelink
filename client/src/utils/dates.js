// Dates are "YYYY-MM-DD" and times are "HH:mm", in the clinic's time zone.
const TIME_ZONE = import.meta.env.VITE_CLINIC_TIMEZONE || 'Asia/Karachi';

const asDate = (date) => new Date(`${date}T00:00:00Z`);

export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date());

export function addDays(date, days) {
  const result = asDate(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function startOfWeek(date) {
  const daysSinceMonday = (asDate(date).getUTCDay() + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

export function listDays(from, to) {
  const days = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
}

export function formatDate(date) {
  if (date === today()) return 'Today';
  if (date === addDays(today(), 1)) return 'Tomorrow';
  return formatFullDate(date);
}

export function formatFullDate(date) {
  return asDate(date).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}

export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

export function formatWait(minutes) {
  if (minutes < 1) return 'Any moment now';
  if (minutes < 60) return `About ${minutes} min`;
  const rest = minutes % 60;
  return `About ${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
}

export function ageFrom(dateOfBirth) {
  const now = today();
  const hadBirthday = now.slice(5) >= dateOfBirth.slice(5);
  return Number(now.slice(0, 4)) - Number(dateOfBirth.slice(0, 4)) - (hadBirthday ? 0 : 1);
}
