import { useState } from 'react';

// Wraps a save, book or delete: tracks "busy" and keeps the error message.
// run() returns true when the action worked.
export function useAction(action) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function run(...args) {
    setBusy(true);
    setError(null);
    try {
      await action(...args);
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { run, busy, error };
}
