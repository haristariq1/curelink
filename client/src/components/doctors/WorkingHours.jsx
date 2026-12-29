import { WEEKDAYS } from '../../utils/constants.js';
import { formatTime } from '../../utils/dates.js';

export function WorkingHours({ doctor }) {
  const { workingDays, startTime, endTime } = doctor;
  const days = workingDays.length === 7 ? 'Every day' : workingDays.map((day) => WEEKDAYS[day]).join(', ');
  return (
    <p className="text-sm">
      {days}
      <br />
      {formatTime(startTime)} to {formatTime(endTime)}
    </p>
  );
}
