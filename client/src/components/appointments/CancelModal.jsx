import { cancelAppointment } from '../../api/appointments.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate, formatTime } from '../../utils/dates.js';
import { ConfirmModal } from '../ui/ConfirmModal.jsx';

export function CancelModal({ appointment, onClose, onDone }) {
  const showToast = useToast();
  const cancel = async () => {
    await cancelAppointment(appointment._id);
    showToast('Appointment cancelled');
    onDone();
  };

  return (
    <ConfirmModal title="Cancel this appointment?" confirmLabel="Cancel appointment" onConfirm={cancel} onClose={onClose}>
      {appointment.doctor.user.name}, {formatDate(appointment.date)} at {formatTime(appointment.time)}.
      The time will be offered to other patients.
    </ConfirmModal>
  );
}
