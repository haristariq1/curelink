import { useCallback, useEffect, useRef, useState } from 'react';

// const { data, error, loading, reload } = useFetch(() => getDoctor(id), [id]);
// Loads again whenever a value in the list changes.
export function useFetch(load, dependencies = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const latestRequest = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(async () => {
    const request = ++latestRequest.current;
    setState((current) => ({ ...current, loading: true }));
    let result;
    try {
      result = { data: await load(), error: null, loading: false };
    } catch (error) {
      result = { data: null, error: error.message, loading: false };
    }
    // Ignore a slow answer to an older question.
    if (request === latestRequest.current) setState(result);
  }, dependencies);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
