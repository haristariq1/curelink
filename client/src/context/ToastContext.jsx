import { createContext, use, useCallback, useEffect, useState } from 'react';

const ToastContext = createContext(null);

// const showToast = useToast();  showToast('Appointment booked');
export const useToast = () => use(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message) => setToast({ message }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={showToast}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
        {toast && (
          <p className="rounded-lg bg-ink px-4 py-3 text-sm font-medium text-canvas shadow-lg">{toast.message}</p>
        )}
      </div>
    </ToastContext>
  );
}
