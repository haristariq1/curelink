import { useState } from 'react';
import { listAllDoctors, listDepartments, removeDoctor, restoreDoctor } from '../../api/clinic.js';
import { DoctorForm } from '../../components/doctors/DoctorForm.jsx';
import { WorkingHours } from '../../components/doctors/WorkingHours.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmModal } from '../../components/ui/ConfirmModal.jsx';
import { EmptyState, ErrorMessage, Loaded } from '../../components/ui/Feedback.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';

function DoctorRow({ doctor, children }) {
  return (
    <Card as="li" className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="min-w-0 grow">
        <h2 className="font-semibold">{doctor.user.name}{!doctor.isActive && ' (removed)'}</h2>
        <p className="text-sm text-muted">{doctor.department?.name}, {doctor.qualification}</p>
        <p className="text-sm text-muted wrap-anywhere">{doctor.user.email}</p>
      </div>
      <div className="shrink-0 sm:w-52">
        <WorkingHours doctor={doctor} />
        <p className="text-sm text-muted">{doctor.slotMinutes} minutes per patient</p>
      </div>
      <div className="flex shrink-0 gap-2 sm:w-44 sm:justify-end">{children}</div>
    </Card>
  );
}

export default function ManageDoctorsPage() {
  const showToast = useToast();
  const doctors = useFetch(listAllDoctors);
  const departments = useFetch(listDepartments);
  const [modal, setModal] = useState(null); // { type: 'form' | 'remove', doctor }
  const closeModal = () => setModal(null);

  const finish = (message) => {
    closeModal();
    showToast(message);
    doctors.reload();
  };
  const remove = async () => {
    await removeDoctor(modal.doctor._id);
    finish('Doctor removed');
  };
  const restore = useAction(async (doctor) => {
    await restoreDoctor(doctor._id);
    finish('Doctor restored');
  });

  return (
    <>
      <PageHeader title="Doctors" description="Profiles, working hours and days off.">
        <Button disabled={!departments.data?.length} onClick={() => setModal({ type: 'form' })}>Add doctor</Button>
      </PageHeader>
      <ErrorMessage>{restore.error}</ErrorMessage>
      <Loaded request={doctors}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState title="No doctors yet">Add a department first, then the doctors who work in it.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {list.map((doctor) => (
                <DoctorRow key={doctor._id} doctor={doctor}>
                  {doctor.isActive ? (
                    <>
                      <Button variant="secondary" onClick={() => setModal({ type: 'form', doctor })}>Edit</Button>
                      <Button variant="danger" onClick={() => setModal({ type: 'remove', doctor })}>Remove</Button>
                    </>
                  ) : (
                    <Button variant="secondary" disabled={restore.busy} onClick={() => restore.run(doctor)}>Restore</Button>
                  )}
                </DoctorRow>
              ))}
            </ul>
          )
        }
      </Loaded>

      {modal?.type === 'form' && (
        <Modal title={modal.doctor ? `Edit ${modal.doctor.user.name}` : 'Add doctor'} onClose={closeModal}>
          <DoctorForm doctor={modal.doctor} departments={departments.data ?? []}
            onSaved={() => finish(modal.doctor ? 'Changes saved' : 'Doctor added')} />
        </Modal>
      )}
      {modal?.type === 'remove' && (
        <ConfirmModal title={`Remove ${modal.doctor.user.name}?`} confirmLabel="Remove doctor"
          onConfirm={remove} onClose={closeModal}>
          They can no longer log in or be booked. Their past records are kept, and you can restore them later.
        </ConfirmModal>
      )}
    </>
  );
}
