import { useCallback, useState } from 'react';

export function useMenu<T = void>() {
  const [state, setState] = useState<{ open: boolean; payload: T | null }>({
    open: false,
    payload: null,
  });
  const open = useCallback((p?: T) => setState({ open: true, payload: p ?? null }), []);

  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  return { state, open, close };
}
