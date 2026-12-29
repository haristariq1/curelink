import { useState } from 'react';
import { formatFullDate } from '../../utils/dates.js';
import { plural } from '../../utils/text.js';
import { Card } from '../ui/Card.jsx';

// Appointments per day. Point at (or tab to) a column to read its value.
// days: [{ date, count }], one for every day, including empty ones.
export function DailyChart({ days }) {
  const [active, setActive] = useState(null);
  const busiest = days.reduce((best, day) => (day.count > best.count ? day : best), days[0]);
  const shown = active ?? busiest;

  return (
    <Card as="section">
      <div className="mb-4 flex flex-wrap justify-between gap-x-4">
        <h2 className="font-semibold">Appointments per day</h2>
        <p className="text-sm text-muted">
          {!active && 'Busiest: '}{formatFullDate(shown.date)}, {plural(shown.count, 'appointment')}
        </p>
      </div>
      <div className="flex h-40 items-stretch border-b border-control" onMouseLeave={() => setActive(null)}>
        {days.map((day) => (
          <button key={day.date} type="button" aria-label={`${formatFullDate(day.date)}: ${plural(day.count, 'appointment')}`}
            onMouseEnter={() => setActive(day)} onFocus={() => setActive(day)} onBlur={() => setActive(null)}
            className="group flex min-w-0 flex-1 items-end justify-center px-px">
            <span className="w-full max-w-6 rounded-t bg-brand group-hover:bg-brand-strong"
              style={{ height: `${(day.count / Math.max(busiest.count, 1)) * 100}%` }} />
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>{formatFullDate(days[0].date)}</span>
        <span>{formatFullDate(days.at(-1).date)}</span>
      </div>
    </Card>
  );
}
