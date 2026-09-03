import { getMillisecondsUntilNextMinute } from '@/infra/app-data/recordingDay';

type SubscribeToForeground = (listener: () => void) => () => void;

/** Owns a lazily started clock; no timers or native listeners exist without subscribers. */
export class MinuteClock {
  private readonly listeners = new Set<() => void>();
  private timestamp = Date.now();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private unsubscribeFromForeground: (() => void) | null = null;

  constructor(private readonly subscribeToForeground: SubscribeToForeground) {}

  getSnapshot = (): number => this.timestamp;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    if (this.listeners.size === 1) {
      this.refreshAndSchedule();
      this.unsubscribeFromForeground = this.subscribeToForeground(this.refreshAndSchedule);
    }
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.clearTimer();
        this.unsubscribeFromForeground?.();
        this.unsubscribeFromForeground = null;
      }
    };
  };

  private clearTimer(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }

  private refreshAndSchedule = (): void => {
    this.clearTimer();
    const now = new Date();
    const changed = now.getTime() !== this.timestamp;
    this.timestamp = now.getTime();
    this.timer = setTimeout(this.refreshAndSchedule, getMillisecondsUntilNextMinute(now));
    if (changed) for (const listener of this.listeners) listener();
  };
}
