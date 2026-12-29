import { useEffect, useId, useRef } from 'react';

// Uses the browser's own <dialog>, which handles focus and the Escape key.
export function Modal({ title, onClose, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const closeOnBackdrop = (event) => {
    if (event.target === dialog.current) onClose();
  };
  const closeOnEscape = (event) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={closeOnEscape} onMouseDown={closeOnBackdrop}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-surface text-ink shadow-xl">
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close"
            className="-mr-2 -mt-2 size-10 rounded-lg text-2xl leading-none text-muted hover:bg-brand-soft">×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
