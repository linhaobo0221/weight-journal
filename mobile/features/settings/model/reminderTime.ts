import type { ReminderPeriod, UserSettings } from './userSettings';

export type ReminderTimeCommand = Readonly<{
  period: ReminderPeriod;
  minuteOfDay: number;
  expectedMinuteOfDay: number;
}>;

export type ReminderTimeSaveResult =
  | { readonly kind: 'saved'; readonly settings: UserSettings }
  | { readonly kind: 'conflict' };

function isMinuteOfDayValid(minuteOfDay: number): boolean {
  return Number.isInteger(minuteOfDay) && minuteOfDay >= 0 && minuteOfDay < 1440;
}

/** 只接受当地墙钟分钟；整小时与分钟不以字符串或 UTC 时间持久化。 */
export function isReminderTimeCommandValid(command: ReminderTimeCommand): boolean {
  return (
    (command.period === 'morning' || command.period === 'evening') &&
    isMinuteOfDayValid(command.minuteOfDay) &&
    isMinuteOfDayValid(command.expectedMinuteOfDay)
  );
}
