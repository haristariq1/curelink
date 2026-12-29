import { useNavigate, useParams } from 'react-router';
import { changeStatus, getAppointment, getPatientHistory, saveRecord } from '../../api/appointments.js';
import { StatusBadge } from '../../components/appointments/StatusBadge.jsx';
import { RecordCard } from '../../components/records/RecordCard.jsx';
import { RecordForm } from '../../components/records/RecordForm.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState, ErrorMessage, Loaded } from '../../components/ui/Feedback.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import { STATUS } from '../../utils/constants.js';
import { ageFrom, formatDate, formatTime, today } from '../../utils/dates.js';

async function loadConsultation(id) {
  const appointment = await getAppointment(id);
  // The history of a cancelled visit is not the doctor's to read.
  if (appointment.status === STATUS.CANCELLED) return { appointment, patient: appointment.patient, records: [] };
  return { appointment, ...(await getPatientHistory(appointment.patient._id)) };
}

function PatientSummary({ patient, reason }) {
  return (
    <Card className="space-y-3 text-sm">
      <p>
        {patient.dateOfBirth ? `${ageFrom(patient.dateOfBirth)} years old` : 'Age not given'}
        <br />
        {patient.phone}
      </p>
      <p className={patient.allergies ? 'rounded-lg bg-danger-soft p-3 font-semibold text-danger' : 'text-muted'}>
        {patient.allergies ? `Allergies: ${patient.allergies}` : 'No allergies given'}
      </p>
      {reason && <p className="wrap-anywhere"><span className="text-muted">Reason for visit: </span>{reason}</p>}
    </Card>
  );
}

export default function ConsultationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const request = useFetch(() => loadConsultation(id), [id]);

  const start = useAction(async () => {
    await changeStatus(id, STATUS.IN_CONSULTATION);
    await request.reload();
  });
  const save = useAction(async (record, { isFinishing }) => {
    await saveRecord(id, record);
    if (isFinishing) {
      await changeStatus(id, STATUS.COMPLETED);
      navigate('/doctor/today');
    }
    showToast(isFinishing ? 'Consultation finished' : 'Saved');
  });

  const renderWorkArea = ({ status, date }, thisRecord) => {
    if (status === STATUS.CHECKED_IN && date === today()) {
      return <Button busy={start.busy} onClick={() => start.run()}>Start consultation</Button>;
    }
    if (![STATUS.IN_CONSULTATION, STATUS.COMPLETED].includes(status)) {
      return <EmptyState title="You can write a prescription once the patient is checked in" />;
    }
    return (
      <Card>
        <h2 className="mb-4 text-lg font-semibold">Diagnosis and prescription</h2>
        <RecordForm record={thisRecord} busy={save.busy}
          onSave={(record) => save.run(record, { isFinishing: false })}
          onFinish={status === STATUS.IN_CONSULTATION ? (record) => save.run(record, { isFinishing: true }) : undefined} />
      </Card>
    );
  };

  return (
    <Loaded request={request}>
      {({ appointment, patient, records }) => {
        const thisRecord = records.find((record) => record.appointment === id);
        const earlierRecords = records.filter((record) => record !== thisRecord);
        return (
          <>
            <PageHeader title={patient.name} description={`${formatDate(appointment.date)} at ${formatTime(appointment.time)}`}>
              <StatusBadge status={appointment.status} />
            </PageHeader>
            <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
              <div className="space-y-4">
                <ErrorMessage>{start.error ?? save.error}</ErrorMessage>
                {renderWorkArea(appointment, thisRecord)}
              </div>
              <aside className="space-y-4 max-lg:order-first">
                <PatientSummary patient={patient} reason={appointment.reason} />
                <h2 className="pt-2 text-lg font-semibold">Medical history</h2>
                {earlierRecords.length === 0 && <p className="text-sm text-muted">No earlier records.</p>}
                {earlierRecords.map((record) => <RecordCard key={record._id} record={record} />)}
              </aside>
            </div>
          </>
        );
      }}
    </Loaded>
  );
}
