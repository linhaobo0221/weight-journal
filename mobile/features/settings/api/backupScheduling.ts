import { AppState, type NativeEventSubscription } from 'react-native';

export function throwIfBackupCancelled(signal: AbortSignal): void {
  if (signal.aborted) {
    throw new Error('BACKUP_CANCELLED');
  }
}

/** 一个短批次结束后让出 JS 线程；取消时同时撤销排队中的回调。 */
class BackupIdleWait {
  private idleId: number | null = null;
  private resolve: (() => void) | null = null;
  private reject: ((error: Error) => void) | null = null;

  constructor(private readonly signal: AbortSignal) {}

  private abort = (): void => {
    this.finish(new Error('BACKUP_CANCELLED'));
  };

  private finish(error?: Error): void {
    if (this.idleId !== null) {
      cancelIdleCallback(this.idleId);
      this.idleId = null;
    }

    this.signal.removeEventListener('abort', this.abort);

    if (error) {
      this.reject?.(error);
    } else {
      this.resolve?.();
    }

    this.resolve = null;
    this.reject = null;
  }

  wait(): Promise<void> {
    throwIfBackupCancelled(this.signal);

    return new Promise((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
      this.signal.addEventListener('abort', this.abort, { once: true });
      this.idleId = requestIdleCallback(() => this.finish(), { timeout: 100 });
    });
  }
}

/** 时钟只累计前台时间；0 毫秒也要等前台，避免后台推进阶段或导航。 */
class BackupForegroundWait {
  private remainingMs: number;
  private startedAtMs: number | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private subscription: NativeEventSubscription | null = null;
  private resolve: (() => void) | null = null;
  private reject: ((error: Error) => void) | null = null;

  constructor(
    private readonly signal: AbortSignal,
    durationMs: number,
  ) {
    this.remainingMs = durationMs;
  }

  private abort = (): void => {
    this.finish(new Error('BACKUP_CANCELLED'));
  };

  private update = (): void => {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    if (this.startedAtMs !== null) {
      this.remainingMs = Math.max(0, this.remainingMs - (performance.now() - this.startedAtMs));
      this.startedAtMs = null;
    }

    if (this.signal.aborted) {
      this.abort();

      return;
    }

    if (AppState.currentState !== 'active') {
      return;
    }

    if (this.remainingMs <= 0) {
      this.finish();

      return;
    }

    this.startedAtMs = performance.now();
    this.timer = setTimeout(this.update, this.remainingMs);
  };

  private finish(error?: Error): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    this.subscription?.remove();
    this.subscription = null;
    this.signal.removeEventListener('abort', this.abort);

    if (error) {
      this.reject?.(error);
    } else {
      this.resolve?.();
    }

    this.resolve = null;
    this.reject = null;
  }

  wait(): Promise<void> {
    throwIfBackupCancelled(this.signal);

    return new Promise((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
      this.subscription = AppState.addEventListener('change', this.update);
      this.signal.addEventListener('abort', this.abort, { once: true });
      this.update();
    });
  }
}

export function waitForBackupIdle(signal: AbortSignal): Promise<void> {
  return new BackupIdleWait(signal).wait();
}

export function waitForBackupForeground({
  signal,
  durationMs = 0,
}: Readonly<{ signal: AbortSignal; durationMs?: number }>): Promise<void> {
  return new BackupForegroundWait(signal, durationMs).wait();
}
