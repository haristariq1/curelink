import { useState } from 'react';
import { deleteDepartment, listDepartments, saveDepartment } from '../../api/clinic.js';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmModal } from '../../components/ui/ConfirmModal.jsx';
import { EmptyState, ErrorMessage, Loaded } from '../../components/ui/Feedback.jsx';
import { Input, Textarea } from '../../components/ui/Field.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';

function DepartmentForm({ department, onSaved }) {
  const { values, field } = useForm({ name: department?.name ?? '', description: department?.description ?? '' });
  const { run, busy, error } = useAction(() => saveDepartment(department?._id, values));

  const submit = async (event) => {
    event.preventDefault();
    if (await run()) onSaved();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label="Name" required maxLength={80} {...field('name')} />
      <Textarea label="What it treats" maxLength={300} {...field('description')} />
      <ErrorMessage>{error}</ErrorMessage>
      <Button type="submit" busy={busy} className="w-full">{department ? 'Save changes' : 'Add department'}</Button>
    </form>
  );
}

export default function ManageDepartmentsPage() {
  const showToast = useToast();
  const request = useFetch(listDepartments);
  const [modal, setModal] = useState(null); // { type: 'form' | 'delete', department }
  const closeModal = () => setModal(null);

  const finish = (message) => {
    closeModal();
    showToast(message);
    request.reload();
  };
  const remove = async () => {
    await deleteDepartment(modal.department._id);
    finish('Department deleted');
  };

  return (
    <>
      <PageHeader title="Departments">
        <Button onClick={() => setModal({ type: 'form' })}>Add department</Button>
      </PageHeader>
      <Loaded request={request}>
        {(departments) =>
          departments.length === 0 ? (
            <EmptyState title="No departments yet">Add one to start adding doctors.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {departments.map((department) => (
                <Card key={department._id} as="li" className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="grow">
                    <h2 className="font-semibold">{department.name}</h2>
                    <p className="text-sm text-muted">{department.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => setModal({ type: 'form', department })}>Edit</Button>
                    <Button variant="danger" onClick={() => setModal({ type: 'delete', department })}>Delete</Button>
                  </div>
                </Card>
              ))}
            </ul>
          )
        }
      </Loaded>

      {modal?.type === 'form' && (
        <Modal title={modal.department ? 'Edit department' : 'Add department'} onClose={closeModal}>
          <DepartmentForm department={modal.department}
            onSaved={() => finish(modal.department ? 'Changes saved' : 'Department added')} />
        </Modal>
      )}
      {modal?.type === 'delete' && (
        <ConfirmModal title={`Delete ${modal.department.name}?`} confirmLabel="Delete department"
          onConfirm={remove} onClose={closeModal}>
          This cannot be undone.
        </ConfirmModal>
      )}
    </>
  );
}
