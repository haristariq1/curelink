import { useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { bookAppointment } from '../../api/appointments.js';
import { getDoctor } from '../../api/clinic.js';
import { SlotPicker } from '../../components/appointments/SlotPicker.jsx';
import { WorkingHours } from '../../components/doctors/WorkingHours.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ErrorMessage, Loaded } from '../../components/ui/Feedback.jsx';
import { Textarea } from '../../components/ui/Field.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import { ROLES } from '../../utils/constants.js';
import { formatDate, formatTime, today } from '../../utils/dates.js';
import { plural } from '../../utils/text.js';

function BookingPanel({ doctor }) {
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // The chosen time lives in the address, so it survives logging in halfway.
  const [params, setParams] = useSearchParams();
  const slot = { date: params.get('date') ?? today(), time: params.get('time') ?? '' };
  const [reason, setReason] = useState('');
  const { run, busy, error } = useAction(() => bookAppointment({ doctorId: doctor._id, ...slot, reason }));

  const book = async () => {
    if (!(await run())) return;
    showToast('Appointment booked');
    navigate('/appointments');
  };

  const slotText = `${formatDate(slot.date)}, ${formatTime(slot.time || '00:00')}`;

  return (
    <Card as="section" className="space-y-6">
      <h2 className="text-lg font-semibold">Choose a time</h2>
      <SlotPicker doctorId={doctor._id} {...slot} onChange={(newSlot) => setParams(newSlot, { replace: true })} />

      {slot.time && (!user || user.role === ROLES.PATIENT) && (
        <div className="space-y-4 border-t border-line pt-6">
          {user ? (
            <>
              <Textarea label="Reason for the visit (optional)" rows={2} maxLength={300}
                value={reason} onChange={(event) => setReason(event.target.value)} />
              <ErrorMessage>{error}</ErrorMessage>
              <Button className="w-full" busy={busy} onClick={book}>Book {slotText}</Button>
            </>
          ) : (
            <Button className="w-full" to="/login" state={{ from: location }}>Log in to book {slotText}</Button>
          )}
        </div>
      )}
      {user && user.role !== ROLES.PATIENT && (
        <p className="text-sm text-muted">Only patient accounts can book appointments.</p>
      )}
    </Card>
  );
}

export default function BookAppointmentPage() {
  const { id } = useParams();
  const request = useFetch(() => getDoctor(id), [id]);

  return (
    <Loaded request={request}>
      {(doctor) => (
        <>
          <PageHeader title={doctor.user.name} description={doctor.department?.name} />
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_2fr]">
            <Card className="space-y-4">
              <p className="text-sm">
                {doctor.qualification}
                <br />
                {plural(doctor.experienceYears, 'year')} of experience
              </p>
              {doctor.bio && <p className="text-sm text-muted">{doctor.bio}</p>}
              <WorkingHours doctor={doctor} />
            </Card>
            <BookingPanel doctor={doctor} />
          </div>
        </>
      )}
    </Loaded>
  );
}
