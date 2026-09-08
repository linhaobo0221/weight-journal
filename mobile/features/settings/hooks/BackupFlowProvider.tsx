import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackupError,
  type BackupFailure,
  type BackupSummary,
  type EncryptedBackup,
} from '@/features/settings/model/backupData';
import { createEncryptedBackup } from '@/features/settings/use-cases/createEncryptedBackup';
import {
  type RenderBackupImage,
  saveEncryptedBackup,
} from '@/features/settings/use-cases/saveEncryptedBackup';

type FlowState = Readonly<{
  phase: 'idle' | 'queued' | 'creating' | 'ready' | 'saving' | 'saved' | 'error';
  completedSteps: number;
  summary: BackupSummary | null;
  failure: BackupFailure | null;
}>;

type FlowContext = Readonly<{
  state: FlowState;
  queue: (password: string) => boolean;
  start: () => void;
  cancel: () => void;
  cancelCreation: () => void;
  save: (render: RenderBackupImage) => void;
}>;

const initialState: FlowState = { phase: 'idle', completedSteps: 0, summary: null, failure: null };

const BackupContext = createContext<FlowContext | null>(null);

/** 只在备份路由组存活；大字节数组与口令不进入 Context 渲染值。 */
export function BackupFlowProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState(initialState);

  const latestState = useRef(state);
  const password = useRef('');
  const encrypted = useRef<EncryptedBackup | null>(null);
  const operation = useRef<AbortController | null>(null);

  const publish = useCallback((next: FlowState) => {
    latestState.current = next;
    setState(next);
  }, []);

  const cancel = useCallback(() => {
    operation.current?.abort();
    operation.current = null;
    password.current = '';
    encrypted.current?.envelope.fill(0);
    encrypted.current = null;
    publish(initialState);
  }, [publish]);

  const queue = useCallback(
    (value: string): boolean => {
      if (latestState.current.phase === 'saving' || !/^[A-Za-z0-9]{6,}$/.test(value)) {
        return false;
      }

      cancel();
      password.current = value;
      publish({ ...initialState, phase: 'queued' });

      return true;
    },
    [cancel, publish],
  );

  const cancelCreation = useCallback(() => {
    if (['queued', 'creating'].includes(latestState.current.phase)) {
      operation.current?.abort();
      password.current = '';
    }
  }, []);

  const start = useCallback(() => {
    if (latestState.current.phase !== 'queued') {
      return;
    }

    const controller = new AbortController();

    operation.current = controller;
    publish({ ...initialState, phase: 'creating' });

    void createEncryptedBackup({
      password: password.current,
      signal: controller.signal,

      onProgress: (progress) => {
        if (!controller.signal.aborted) {
          publish({ ...latestState.current, ...progress });
        }
      },
    })
      .then((result) => {
        if (controller.signal.aborted) {
          result.envelope.fill(0);

          return;
        }

        encrypted.current = result;
        password.current = '';
        publish({ phase: 'ready', completedSteps: 3, summary: result.summary, failure: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        password.current = '';

        publish({
          ...latestState.current,
          phase: 'error',
          failure: error instanceof BackupError ? error.kind : 'prepare',
        });
      })
      .finally(() => {
        controller.abort();

        if (operation.current === controller) {
          operation.current = null;
        }
      });
  }, [publish]);

  const save = useCallback(
    (render: RenderBackupImage) => {
      if (latestState.current.phase !== 'ready' || !encrypted.current) {
        return;
      }

      const controller = new AbortController();

      operation.current = controller;
      publish({ ...latestState.current, phase: 'saving' });

      void saveEncryptedBackup({ encrypted: encrypted.current, render, signal: controller.signal })
        .then(() => {
          if (!controller.signal.aborted) {
            publish({ ...latestState.current, phase: 'saved', failure: null });
          }
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            publish({
              ...latestState.current,
              phase: 'ready',
              failure: error instanceof BackupError ? error.kind : 'save',
            });
          }
        })
        .finally(() => {
          controller.abort();

          if (operation.current === controller) {
            operation.current = null;
          }
        });
    },
    [publish],
  );

  useEffect(
    () => () => {
      operation.current?.abort();
      password.current = '';
      encrypted.current?.envelope.fill(0);
      encrypted.current = null;
    },
    [],
  );

  const value = useMemo(
    () => ({ state, queue, start, cancel, cancelCreation, save }),
    [state, queue, start, cancel, cancelCreation, save],
  );

  return <BackupContext value={value}>{children}</BackupContext>;
}

export function useBackupFlow(): FlowContext {
  const flow = useContext(BackupContext);

  if (!flow) {
    throw new Error('BACKUP_FLOW_PROVIDER_REQUIRED');
  }

  return flow;
}
