import { useState } from 'react';
import { rescheduleAppointment } from '../../api/appointments.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { formatDate, formatTime, today } from '../../utils/dates.js';
import { Button } from '../ui/Button.jsx';
import { ErrorMessage } from '../ui/Feedback.jsx';
import { Modal } from '../ui/Modal.jsx';
import { SlotPicker } from './SlotPicker.jsx';

export function RescheduleModal({ appointment, onClose, onDone }) {
  const showToast = useToast();
  const firstDate = appointment.date < today() ? today() : appointment.date;
  const [slot, setSlot] = useState({ date: firstDate, time: '' });
  const { run, busy, error } = useAction(() => rescheduleAppointment(appointment._id, slot));

  const save = async () => {
    if (!(await run())) return;
    showToast(`Moved to ${formatDate(slot.date)}, ${formatTime(slot.time)}`);
    onDone();
    onClose();
  };

  return (
    <Modal title="Move appointment" onClose={onClose}>
      <div className="space-y-5">
        <p className="text-muted">
          Now: {formatDate(appointment.date)}, {formatTime(appointment.time)} with {appointment.doctor.user.name}
        </p>
        <SlotPicker doctorId={appointment.doctor._id} {...slot} ignoreAppointment={appointment._id} onChange={setSlot} />
        <ErrorMessage>{error}</ErrorMessage>
        <Button className="w-full" disabled={!slot.time} busy={busy} onClick={save}>
          {slot.time ? `Move to ${formatDate(slot.date)}, ${formatTime(slot.time)}` : 'Choose a new time'}
        </Button>
      </div>
    </Modal>
  );
}
