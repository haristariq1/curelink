import { formatDate, formatTime } from '../../utils/dates.js';
import { Card } from '../ui/Card.jsx';
import { StatusBadge } from './StatusBadge.jsx';

// One appointment in any list. "title" is whoever the reader needs to see, and
// "children" are the buttons that make sense on that page.
export function AppointmentCard({ appointment, title, subtitle, showDate = true, children }) {
  const { date, time, reason, status } = appointment;
  return (
    <Card as="li" className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="shrink-0 sm:w-36">
        <p className="text-lg font-bold tabular-nums">{formatTime(time)}</p>
        {showDate && <p className="text-sm text-muted">{formatDate(date)}</p>}
      </div>
      <div className="min-w-0 grow">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-semibold">{title}</h3>
          <StatusBadge status={status} />
        </div>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        {reason && <p className="mt-1 text-sm wrap-anywhere">{reason}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2 empty:hidden sm:justify-end">{children}</div>}
    </Card>
  );
}
