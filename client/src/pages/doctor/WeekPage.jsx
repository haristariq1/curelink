import { useState } from 'react';
import { Link } from 'react-router';
import { listAppointments } from '../../api/appointments.js';
import { StatusBadge } from '../../components/appointments/StatusBadge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Loaded } from '../../components/ui/Feedback.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { STATUS } from '../../utils/constants.js';
import { addDays, formatDate, formatFullDate, formatTime, listDays, startOfWeek, today } from '../../utils/dates.js';

function DayCard({ day, appointments }) {
  return (
    <Card as="section">
      <h2 className="mb-3 font-semibold">{formatDate(day)}</h2>
      {appointments.length === 0 && <p className="text-sm text-muted">No appointments</p>}
      <ul className="divide-y divide-line">
        {appointments.map(({ _id, time, patient, status }) => (
          <li key={_id}>
            <Link to={`/doctor/appointments/${_id}`}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm hover:text-brand">
              <span className="w-18 font-semibold tabular-nums">{formatTime(time)}</span>
              <span className="grow">{patient.name}</span>
              <StatusBadge status={status} />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function WeekPage() {
  const [weekStart, setWeekStart] = useState(startOfWeek(today()));
  const weekEnd = addDays(weekStart, 6);
  const request = useFetch(() => listAppointments({ from: weekStart, to: weekEnd, limit: 200 }), [weekStart]);

  return (
    <>
      <PageHeader title="Week" description={`${formatFullDate(weekStart)} to ${formatFullDate(weekEnd)}`}>
        <Button variant="secondary" onClick={() => setWeekStart(addDays(weekStart, -7))}>Previous</Button>
        <Button variant="secondary" onClick={() => setWeekStart(startOfWeek(today()))}>This week</Button>
        <Button variant="secondary" onClick={() => setWeekStart(addDays(weekStart, 7))}>Next</Button>
      </PageHeader>
      <Loaded request={request}>
        {({ appointments }) => {
          const kept = appointments.filter(({ status }) => status !== STATUS.CANCELLED);
          return (
            <div className="grid items-start gap-4 md:grid-cols-2">
              {listDays(weekStart, weekEnd).map((day) => (
                <DayCard key={day} day={day} appointments={kept.filter(({ date }) => date === day)} />
              ))}
            </div>
          );
        }}
      </Loaded>
    </>
  );
}
