import { useEffect } from 'react';
import { useParams } from 'react-router';
import { getAppointment, getQueueStatus } from '../../api/appointments.js';
import { StatusBadge } from '../../components/appointments/StatusBadge.jsx';
import { QueueLine } from '../../components/queue/QueueLine.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState, Loaded } from '../../components/ui/Feedback.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useQueueUpdates } from '../../hooks/useQueueUpdates.js';
import { STATUS } from '../../utils/constants.js';
import { formatDate, formatTime, formatWait } from '../../utils/dates.js';
import { plural } from '../../utils/text.js';

const REFRESH_WAIT_EVERY_MS = 60_000;

function headlineFor({ status, peopleAhead }) {
  if (status === STATUS.IN_CONSULTATION) return 'It is your turn';
  if (peopleAhead === 0) return 'You are next';
  return `${plural(peopleAhead, 'person', 'people')} ahead of you`;
}

function QueueDetails({ queue }) {
  const isInside = queue.status === STATUS.IN_CONSULTATION;
  return (
    <Card className="space-y-6 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-3xl font-bold tracking-tight" aria-live="polite">{headlineFor(queue)}</p>
        <StatusBadge status={queue.status} />
      </div>
      {!isInside && (
        <>
          <QueueLine peopleAhead={queue.peopleAhead} />
          <dl className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted">Estimated wait</dt>
              <dd className="text-xl font-semibold">{formatWait(queue.estimatedWaitMinutes)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Now with the doctor</dt>
              <dd className="text-xl font-semibold">
                {queue.nowServingTime ? `The ${formatTime(queue.nowServingTime)} patient` : 'Nobody yet'}
              </dd>
            </div>
          </dl>
          <p className="text-sm text-muted">
            {queue.status === STATUS.CHECKED_IN
              ? 'You are checked in. Please stay nearby.'
              : 'Tell the clinic when you arrive, so they can check you in.'}
          </p>
        </>
      )}
    </Card>
  );
}

export default function LiveQueuePage() {
  const { id } = useParams();
  const appointment = useFetch(() => getAppointment(id), [id]);
  const queue = useFetch(() => getQueueStatus(id), [id]);
  const { reload } = queue;

  useQueueUpdates(appointment.data?.doctor._id, appointment.data?.date, reload);

  // The wait also shrinks as time passes. Skipped while the tab is hidden, to save energy.
  useEffect(() => {
    const refreshIfVisible = () => {
      if (!document.hidden) reload();
    };
    const timer = setInterval(refreshIfVisible, REFRESH_WAIT_EVERY_MS);
    document.addEventListener('visibilitychange', refreshIfVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshIfVisible);
    };
  }, [reload]);

  return (
    <div className="mx-auto max-w-2xl">
      <Loaded request={appointment}>
        {({ doctor, date, time }) => (
          <PageHeader title="Live queue"
            description={`${doctor.user.name}, ${formatDate(date)} at ${formatTime(time)}`} />
        )}
      </Loaded>
      <Loaded request={queue}>
        {(status) => {
          if (!status.isInQueue) {
            return (
              <EmptyState title="This appointment is no longer in the queue">
                <Button variant="secondary" to="/prescriptions">See my prescriptions</Button>
              </EmptyState>
            );
          }
          if (!status.isToday) return <EmptyState title="The live queue opens on the day of your visit" />;
          return <QueueDetails queue={status} />;
        }}
      </Loaded>
    </div>
  );
}
