import { useEffect, useRef } from 'react';
import { API_URL, getToken } from '../api/client.js';

// Calls onUpdate whenever this doctor's queue changes on this date.
export function useQueueUpdates(doctorId, date, onUpdate) {
  const latestOnUpdate = useRef(onUpdate);
  useEffect(() => {
    latestOnUpdate.current = onUpdate;
  });

  useEffect(() => {
    if (!doctorId || !date) return undefined;
    let socket;
    let closed = false;
    let hasConnectedBefore = false;

    // Loaded only on pages that show a live queue.
    import('socket.io-client').then(({ io }) => {
      if (closed) return;
      socket = io(API_URL || window.location.origin, { auth: { token: getToken() } });
      socket.on('connect', () => {
        socket.emit('queue:join', { doctorId, date });
        // Catch up on anything missed while offline.
        if (hasConnectedBefore) latestOnUpdate.current();
        hasConnectedBefore = true;
      });
      socket.on('queue:updated', () => latestOnUpdate.current());
    });

    return () => {
      closed = true;
      socket?.close();
    };
  }, [doctorId, date]);
}
