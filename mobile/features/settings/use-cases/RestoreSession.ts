import { waitForBackupForeground } from '@/features/settings/api/backupScheduling';
import { readRestoreImage, selectRestoreImage } from '@/features/settings/api/restoreImage';
import { confirmRestoreBackup } from '@/features/settings/api/restoreStorage';
import type { BackupSnapshot } from '@/features/settings/model/backupData';
import {
  getRestoreSummary,
  initialRestoreState,
  isRestoreCommitLocked,
  type PreparedRestore,
  RestoreError,
  type RestoreState,
} from '@/features/settings/model/restoreBackup';
import { refreshNotifications } from '@/features/settings/use-cases/refreshNotifications';
import {
  restoreEncryptedBackup,
  verifyRestorePassword,
} from '@/features/settings/use-cases/restoreEncryptedBackup';

/** 恢复路由组专有会话：大数据与口令不进入 React 快照，也不跨会话继续写入。 */
export class RestoreSession {
  state: RestoreState = initialRestoreState;

  private listener: ((state: RestoreState) => void) | null = null;
  private operation: AbortController | null = null;
  private envelope: Uint8Array | null = null;
  private snapshot: BackupSnapshot | null = null;
  private prepared: PreparedRestore | null = null;
  private disposed = false;

  constructor(private readonly reloadSettings: () => Promise<void>) {}

  subscribe = (listener: (state: RestoreState) => void): (() => void) => {
    this.disposed = false;
    this.listener = listener;
    listener(this.state);

    return this.dispose;
  };

  private publish = (changes: Partial<RestoreState>): void => {
    if (this.disposed) {
      return;
    }

    this.state = { ...this.state, ...changes };
    this.listener?.(this.state);
  };

  private releaseData(): void {
    this.envelope?.fill(0);
    this.envelope = null;
    this.snapshot = null;
    this.prepared = null;
  }

  private dispose = (): void => {
    this.disposed = true;
    this.listener = null;
    this.operation?.abort();
    this.releaseData();
  };

  reset = (): boolean => {
    if (isRestoreCommitLocked(this.state.phase)) {
      return false;
    }

    this.operation?.abort();
    this.operation = null;
    this.releaseData();
    this.publish(initialRestoreState);

    return true;
  };

  select = async (): Promise<void> => {
    if (this.operation || isRestoreCommitLocked(this.state.phase)) {
      return;
    }

    const previous = this.state;
    const controller = new AbortController();
    let imageChosen = false;

    this.operation = controller;
    this.publish({ phase: 'selecting', failure: null });

    try {
      const uri = await selectRestoreImage();

      if (controller.signal.aborted) {
        return;
      }

      if (!uri) {
        this.publish(previous);

        return;
      }

      this.releaseData();
      imageChosen = true;
      this.publish({ imageUri: uri, summary: null, completedSteps: 0 });

      const envelope = await readRestoreImage({ uri, signal: controller.signal });

      if (controller.signal.aborted) {
        envelope.fill(0);

        return;
      }

      this.envelope = envelope;
      this.publish({ phase: 'selected' });
    } catch {
      if (!controller.signal.aborted) {
        this.publish({
          phase: imageChosen ? 'invalid' : previous.phase,
          failure: imageChosen ? 'image' : 'read',
        });
      }
    } finally {
      controller.abort();

      if (this.operation === controller) {
        this.operation = null;
      }
    }
  };

  invalidateImage = (): void => {
    if (!['selected', 'verifying', 'invalid', 'selecting'].includes(this.state.phase)) {
      return;
    }

    this.operation?.abort();
    this.operation = null;
    this.releaseData();
    this.publish({ phase: 'invalid', imageUri: null, summary: null, failure: 'image' });
  };

  verify = async (password: string): Promise<void> => {
    if (this.operation || this.state.phase !== 'selected' || !this.envelope || !password) {
      return;
    }

    const controller = new AbortController();

    this.operation = controller;
    this.publish({ phase: 'verifying' });

    try {
      const snapshot = await verifyRestorePassword({
        envelope: this.envelope,
        password,
        signal: controller.signal,
      });

      if (!controller.signal.aborted) {
        this.snapshot = snapshot;
        this.publish({ phase: 'verified', summary: getRestoreSummary(snapshot), failure: null });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const failure = error instanceof RestoreError ? error.kind : 'image';

        this.publish({ phase: failure === 'password' ? 'selected' : 'invalid', failure });
      }
    } finally {
      controller.abort();

      if (this.operation === controller) {
        this.operation = null;
      }
    }
  };

  returnToPassword = (): boolean => {
    if (!this.cancelProcessing() || !this.envelope) {
      return false;
    }

    this.snapshot = null;
    this.prepared = null;
    this.publish({ phase: 'selected', summary: null, failure: null, completedSteps: 0 });

    return true;
  };

  queue = (): boolean => {
    if (this.operation || this.state.phase !== 'verified' || !this.snapshot) {
      return false;
    }

    this.publish({ phase: 'queued', completedSteps: 0, failure: null });

    return true;
  };

  cancelProcessing = (): boolean => {
    if (isRestoreCommitLocked(this.state.phase)) {
      return false;
    }

    this.operation?.abort();
    this.operation = null;

    if (this.snapshot && this.state.failure !== 'refresh') {
      this.publish({ phase: 'verified', failure: null });
    }

    return true;
  };

  private complete = async (signal: AbortSignal): Promise<void> => {
    // 排程失败保留 pending/error，不能把已提交数据报告成恢复失败。
    await refreshNotifications().catch(() => undefined);

    try {
      await this.reloadSettings();
      await waitForBackupForeground({ signal });
      this.releaseData();
      this.publish({ phase: 'complete', completedSteps: 3, failure: null });
    } catch {
      if (!signal.aborted) {
        this.publish({ phase: 'failed', failure: 'refresh' });
      }
    }
  };

  start = async (): Promise<void> => {
    if (this.operation || this.state.phase !== 'queued' || !this.snapshot) {
      return;
    }

    const controller = new AbortController();

    this.operation = controller;
    this.publish({ phase: 'restoring' });

    try {
      await restoreEncryptedBackup({
        snapshot: this.snapshot,
        signal: controller.signal,
        onProgress: (completedSteps) => this.publish({ completedSteps }),

        onCommitStarted: (prepared) => {
          this.prepared = prepared;
          this.publish({ phase: 'committing' });
        },

        onCommitted: () => this.publish({ phase: 'committed' }),
      });

      await this.complete(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        this.publish({
          phase: 'failed',
          failure: error instanceof RestoreError ? error.kind : 'write',
        });
      }
    } finally {
      controller.abort();

      if (this.operation === controller) {
        this.operation = null;
      }
    }
  };

  retryCompletion = async (): Promise<void> => {
    if (this.operation || this.state.failure !== 'refresh' || !this.prepared) {
      return;
    }

    const controller = new AbortController();

    this.operation = controller;
    this.publish({ phase: 'committed' });

    try {
      if (!(await confirmRestoreBackup(this.prepared))) {
        this.publish({ phase: 'failed', failure: 'write' });

        return;
      }

      await this.complete(controller.signal);
    } catch {
      this.publish({ phase: 'failed', failure: 'refresh' });
    } finally {
      controller.abort();

      if (this.operation === controller) {
        this.operation = null;
      }
    }
  };
}
