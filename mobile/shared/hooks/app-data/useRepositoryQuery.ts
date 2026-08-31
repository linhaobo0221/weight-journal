import { useCallback, useEffect, useRef, useState } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppDataChange } from '@/infra/app-data/appDataTypes';

type RepositoryQueryState<Result> = {
  data: Result | null;
  error: Error | null;
  isLoading: boolean;
};

type UseRepositoryQueryOptions<Result> = {
  load: () => Promise<Result>;
  shouldReload: (change: AppDataChange) => boolean;
};

export type RepositoryQueryResult<Result> = RepositoryQueryState<Result> & {
  reload: () => void;
};

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error('Unable to load local app data');
}

/**
 * Runs one screen-owned Repository query and fences stale async results.
 *
 * Existing data remains visible during refresh, so a write never exposes a partial or
 * intermediate page state while the replacement snapshot is loading.
 */
export function useRepositoryQuery<Result>({
  load,
  shouldReload,
}: UseRepositoryQueryOptions<Result>): RepositoryQueryResult<Result> {
  const latestRequestId = useRef(0);
  const [state, setState] = useState<RepositoryQueryState<Result>>({
    data: null,
    error: null,
    isLoading: true,
  });

  const reload = useCallback(() => {
    const requestId = latestRequestId.current + 1;
    latestRequestId.current = requestId;
    setState((currentState) => ({ ...currentState, error: null, isLoading: true }));

    void load().then(
      (data) => {
        if (latestRequestId.current === requestId) {
          setState({ data, error: null, isLoading: false });
        }
      },
      (error: unknown) => {
        if (latestRequestId.current === requestId) {
          setState((currentState) => ({
            ...currentState,
            error: toError(error),
            isLoading: false,
          }));
        }
      },
    );
  }, [load]);

  useEffect(() => {
    reload();

    return () => {
      latestRequestId.current += 1;
    };
  }, [reload]);

  useEffect(
    () => appDataRepository.subscribe((change) => shouldReload(change) && reload()),
    [reload, shouldReload],
  );

  return { ...state, reload };
}
