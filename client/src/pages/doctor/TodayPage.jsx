import { useNavigate } from 'react-router';
import { changeStatus, listAppointments } from '../../api/appointments.js';
import { AppointmentCard } from '../../components/appointments/AppointmentCard.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, ErrorMessage, Loaded } from '../../components/ui/Feedback.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useQueueUpdates } from '../../hooks/useQueueUpdates.js';
import { ACTIVE_STATUSES, STATUS } from '../../utils/constants.js';
import { formatFullDate, today } from '../../utils/dates.js';
import { plural } from '../../utils/text.js';

function QueueActions({ appointment, busy, onChangeStatus }) {
  const { _id, status } = appointment;
  const consultationPage = `/doctor/appointments/${_id}`;

  if (status === STATUS.IN_CONSULTATION) return <Button to={consultationPage}>Open consultation</Button>;
  if (status === STATUS.COMPLETED) return <Button variant="secondary" to={consultationPage}>Open record</Button>;
  if (!ACTIVE_STATUSES.includes(status)) return null;

  const isHere = status === STATUS.CHECKED_IN;
  return (
    <>
      <Button disabled={busy} variant={isHere ? 'primary' : 'secondary'}
        onClick={() => onChangeStatus(appointment, isHere ? STATUS.IN_CONSULTATION : STATUS.CHECKED_IN)}>
        {isHere ? 'Start consultation' : 'Check in'}
      </Button>
      <Button variant="quiet" disabled={busy} onClick={() => onChangeStatus(appointment, STATUS.NO_SHOW)}>
        Did not come
      </Button>
    </>
  );
}

export default function TodayPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const date = today();
  const request = useFetch(() => listAppointments({ from: date, to: date, limit: 200 }), [date]);
  useQueueUpdates(user.doctorId, date, request.reload);

  const { run, busy, error } = useAction(async (appointment, status) => {
    await changeStatus(appointment._id, status);
    if (status === STATUS.IN_CONSULTATION) navigate(`/doctor/appointments/${appointment._id}`);
    else await request.reload();
  });

  const renderList = (appointments) => (
    <ul className="space-y-3">
      {appointments.map((appointment) => (
        <AppointmentCard key={appointment._id} appointment={appointment} title={appointment.patient.name}
          subtitle={appointment.patient.phone} showDate={false}>
          <QueueActions appointment={appointment} busy={busy} onChangeStatus={run} />
        </AppointmentCard>
      ))}
    </ul>
  );

  return (
    <>
      <PageHeader title="Today" description={formatFullDate(date)} />
      <div className="space-y-8">
        <ErrorMessage>{error}</ErrorMessage>
        <Loaded request={request}>
          {({ appointments }) => {
            const waiting = appointments.filter(({ status }) => ACTIVE_STATUSES.includes(status));
            const finished = appointments.filter(({ status }) => !ACTIVE_STATUSES.includes(status));
            return (
              <>
                <section>
                  <h2 className="mb-4 text-lg font-semibold">{plural(waiting.length, 'patient')} to see</h2>
                  {waiting.length > 0
                    ? renderList(waiting)
                    : <EmptyState title="Nobody is waiting">New bookings appear here by themselves.</EmptyState>}
                </section>
                {finished.length > 0 && (
                  <section>
                    <h2 className="mb-4 text-lg font-semibold">Done</h2>
                    {renderList(finished)}
                  </section>
                )}
              </>
            );
          }}
        </Loaded>
      </div>
    </>
  );
}
