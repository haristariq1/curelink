import { useState } from 'react';
import { changeStatus, listAppointments } from '../../api/appointments.js';
import { listAllDoctors } from '../../api/clinic.js';
import { AppointmentCard } from '../../components/appointments/AppointmentCard.jsx';
import { CancelModal } from '../../components/appointments/CancelModal.jsx';
import { RescheduleModal } from '../../components/appointments/RescheduleModal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, ErrorMessage, Loaded } from '../../components/ui/Feedback.jsx';
import { Input, Select } from '../../components/ui/Field.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import { STATUS, STATUS_LABELS } from '../../utils/constants.js';
import { today } from '../../utils/dates.js';
import { plural } from '../../utils/text.js';

const statusOptions = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }));

export default function ManageAppointmentsPage() {
  const [filters, setFilters] = useState({ from: today(), to: '', status: '', doctor: '', page: 1 });
  const [modal, setModal] = useState(null); // { type: 'move' | 'cancel', appointment }
  const doctors = useFetch(listAllDoctors);
  const request = useFetch(() => listAppointments(filters), [filters]);
  const checkIn = useAction(async (id) => {
    await changeStatus(id, STATUS.CHECKED_IN);
    await request.reload();
  });

  const setFilter = ({ target }) => setFilters((current) => ({ ...current, [target.name]: target.value, page: 1 }));
  const modalProps = { appointment: modal?.appointment, onClose: () => setModal(null), onDone: request.reload };

  const renderActions = (appointment) => {
    const { _id, status, date } = appointment;
    const isBooked = status === STATUS.BOOKED;
    const canCancel = date >= today() && [STATUS.BOOKED, STATUS.CHECKED_IN].includes(status);
    return (
      <>
        {isBooked && date === today() && (
          <Button disabled={checkIn.busy} onClick={() => checkIn.run(_id)}>Check in</Button>
        )}
        {isBooked && <Button variant="secondary" onClick={() => setModal({ type: 'move', appointment })}>Move</Button>}
        {canCancel && <Button variant="secondary" onClick={() => setModal({ type: 'cancel', appointment })}>Cancel</Button>}
      </>
    );
  };

  return (
    <>
      <PageHeader title="Appointments" />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Input label="From" name="from" type="date" value={filters.from} onChange={setFilter} />
        <Input label="To" name="to" type="date" value={filters.to} onChange={setFilter} />
        <Select label="Status" name="status" placeholder="Any status" options={statusOptions}
          value={filters.status} onChange={setFilter} />
        <Select label="Doctor" name="doctor" placeholder="All doctors" value={filters.doctor} onChange={setFilter}
          options={(doctors.data ?? []).map(({ _id, user }) => ({ value: _id, label: user.name }))} />
      </div>
      <ErrorMessage>{checkIn.error}</ErrorMessage>
      <Loaded request={request}>
        {({ appointments, total, page, pages }) =>
          total === 0 ? (
            <EmptyState title="No appointments match these filters" />
          ) : (
            <>
              <p className="mb-3 text-sm text-muted">{plural(total, 'appointment')}</p>
              <ul className="space-y-3">
                {appointments.map((appointment) => (
                  <AppointmentCard key={appointment._id} appointment={appointment} title={appointment.patient.name}
                    subtitle={`${appointment.doctor.user.name}, ${appointment.patient.phone}`}>
                    {renderActions(appointment)}
                  </AppointmentCard>
                ))}
              </ul>
              <Pagination page={page} pages={pages}
                onChange={(newPage) => setFilters((current) => ({ ...current, page: newPage }))} />
            </>
          )
        }
      </Loaded>
      {modal?.type === 'move' && <RescheduleModal {...modalProps} />}
      {modal?.type === 'cancel' && <CancelModal {...modalProps} />}
    </>
  );
}
