import { useCallback, useEffect, useRef, useState } from 'react';

type OperationCallbacks<Result> = {
  /** A successful navigation/deletion is terminal until this page unmounts. */
  lockOnSuccess?: boolean;
  onDiscard?: (result: Result) => void;
  onError?: (error: unknown) => void;
  onStart?: () => void;
  onSuccess?: (result: Result) => void;
};

/** Page-owned operation state. Owns re-entry and unmount guards, never persisted business data. */
export function useAsyncOperation<Phase extends string = 'saving'>() {
  const busy = useRef(false);
  const mounted = useRef(true);
  const [state, setState] = useState<{ failed: boolean; phase: Phase | null }>({
    failed: false,
    phase: null,
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const isBusy = useCallback(() => busy.current, []);
  const run = useCallback(
    async <Result>(
      phase: Phase,
      operation: () => Promise<Result> | Result,
      callbacks: OperationCallbacks<Result> = {},
    ): Promise<void> => {
      if (busy.current) return;
      busy.current = true;
      setState({ failed: false, phase });
      let succeeded = false;
      try {
        callbacks.onStart?.();
        const result = await operation();
        if (mounted.current) callbacks.onSuccess?.(result);
        else callbacks.onDiscard?.(result);
        succeeded = true;
      } catch (error: unknown) {
        if (mounted.current) {
          setState({ failed: true, phase: null });
          callbacks.onError?.(error);
        }
      } finally {
        const keepLocked = succeeded && callbacks.lockOnSuccess === true;
        busy.current = keepLocked;
        if (mounted.current && !keepLocked) setState((current) => ({ ...current, phase: null }));
      }
    },
    [],
  );

  return {
    hasError: state.failed,
    isBusy,
    isRunning: state.phase !== null,
    operation: state.phase,
    run,
  };
}
