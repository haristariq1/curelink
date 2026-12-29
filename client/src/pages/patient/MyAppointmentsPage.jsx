import { useState } from 'react';
import { listAppointments } from '../../api/appointments.js';
import { AppointmentCard } from '../../components/appointments/AppointmentCard.jsx';
import { CancelModal } from '../../components/appointments/CancelModal.jsx';
import { RescheduleModal } from '../../components/appointments/RescheduleModal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, Loaded } from '../../components/ui/Feedback.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { ACTIVE_STATUSES, STATUS } from '../../utils/constants.js';
import { today } from '../../utils/dates.js';

const titleAndSubtitle = ({ doctor }) => ({ title: doctor.user.name, subtitle: doctor.department?.name });
const isUpcoming = ({ date, status }) => date >= today() && ACTIVE_STATUSES.includes(status);

function UpcomingActions({ appointment, onMove, onCancel }) {
  const canCancel = [STATUS.BOOKED, STATUS.CHECKED_IN].includes(appointment.status);
  return (
    <>
      {appointment.date === today() && <Button to={`/appointments/${appointment._id}/queue`}>Live queue</Button>}
      {appointment.status === STATUS.BOOKED && <Button variant="secondary" onClick={onMove}>Move</Button>}
      {canCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
    </>
  );
}

export default function MyAppointmentsPage() {
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // { type: 'move' | 'cancel', appointment }
  const upcoming = useFetch(() => listAppointments({ from: today(), limit: 200 }));
  const history = useFetch(() => listAppointments({ to: today(), sort: 'newest', page }), [page]);

  const reload = () => {
    upcoming.reload();
    history.reload();
  };
  const modalProps = { appointment: modal?.appointment, onClose: () => setModal(null), onDone: reload };

  return (
    <>
      <PageHeader title="My appointments">
        <Button to="/doctors">Book an appointment</Button>
      </PageHeader>

      <section className="mb-12">
        <h2 className="mb-4 text-lg font-semibold">Upcoming</h2>
        <Loaded request={upcoming}>
          {({ appointments }) => {
            const active = appointments.filter(isUpcoming);
            if (active.length === 0) return <EmptyState title="Nothing booked">Your next appointment will show here.</EmptyState>;
            return (
              <ul className="space-y-3">
                {active.map((appointment) => (
                  <AppointmentCard key={appointment._id} appointment={appointment} {...titleAndSubtitle(appointment)}>
                    <UpcomingActions appointment={appointment}
                      onMove={() => setModal({ type: 'move', appointment })}
                      onCancel={() => setModal({ type: 'cancel', appointment })} />
                  </AppointmentCard>
                ))}
              </ul>
            );
          }}
        </Loaded>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">History</h2>
        <Loaded request={history}>
          {({ appointments, pages }) => {
            const past = appointments.filter((appointment) => !isUpcoming(appointment));
            return (
              <>
                {past.length === 0 && <p className="text-muted">Past visits will show here.</p>}
                <ul className="space-y-3">
                  {past.map((appointment) => (
                    <AppointmentCard key={appointment._id} appointment={appointment} {...titleAndSubtitle(appointment)} />
                  ))}
                </ul>
                <Pagination page={page} pages={pages} onChange={setPage} />
              </>
            );
          }}
        </Loaded>
      </section>

      {modal?.type === 'move' && <RescheduleModal {...modalProps} />}
      {modal?.type === 'cancel' && <CancelModal {...modalProps} />}
    </>
  );
}
