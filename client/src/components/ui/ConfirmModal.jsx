import { useAction } from '../../hooks/useAction.js';
import { Button } from './Button.jsx';
import { ErrorMessage } from './Feedback.jsx';
import { Modal } from './Modal.jsx';

// Asks before something that is hard to undo. Closes itself once onConfirm succeeds.
export function ConfirmModal({ title, confirmLabel, onConfirm, onClose, children }) {
  const { run, busy, error } = useAction(onConfirm);
  const confirm = async () => {
    if (await run()) onClose();
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div className="space-y-5">
        <div className="text-muted">{children}</div>
        <ErrorMessage>{error}</ErrorMessage>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Go back</Button>
          <Button variant="danger" busy={busy} onClick={confirm}>{confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  );
}
