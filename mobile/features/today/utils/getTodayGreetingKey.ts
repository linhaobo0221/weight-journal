const EARLY_MORNING_START_HOUR = 5;
const MORNING_START_HOUR = 9;
const NOON_START_HOUR = 12;
const AFTERNOON_START_HOUR = 14;
const EVENING_START_HOUR = 18;
const HOUR_FORMAT_LOCALE = 'en-US';

export type TodayGreetingKey =
  | 'today.greetingEarlyMorning'
  | 'today.greetingMorning'
  | 'today.greetingNoon'
  | 'today.greetingAfternoon'
  | 'today.greetingEvening';

function getHourInTimeZone(date: Date, timeZone?: string | null): number {
  if (!timeZone) {
    return date.getHours();
  }

  try {
    const hourPart = new Intl.DateTimeFormat(HOUR_FORMAT_LOCALE, {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone,
    })
      .formatToParts(date)
      .find((part) => part.type === 'hour');
    const hour = Number(hourPart?.value);

    return Number.isInteger(hour) ? hour : date.getHours();
  } catch {
    return date.getHours();
  }
}

export function getTodayGreetingKey(date: Date, timeZone?: string | null): TodayGreetingKey {
  const hour = getHourInTimeZone(date, timeZone);

  if (hour >= EARLY_MORNING_START_HOUR && hour < MORNING_START_HOUR) {
    return 'today.greetingEarlyMorning';
  }

  if (hour >= MORNING_START_HOUR && hour < NOON_START_HOUR) {
    return 'today.greetingMorning';
  }

  if (hour >= NOON_START_HOUR && hour < AFTERNOON_START_HOUR) {
    return 'today.greetingNoon';
  }

  if (hour >= AFTERNOON_START_HOUR && hour < EVENING_START_HOUR) {
    return 'today.greetingAfternoon';
  }

  return 'today.greetingEvening';
}
