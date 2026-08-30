const DEFAULT_RECORDING_DAY_START_TIME = '00:00';

type RecordingDayStart = {
  hour: number;
  minute: number;
  totalMinutes: number;
};

type ZonedDateTimeParts = {
  day: number;
  hour: number;
  minute: number;
  month: number;
  year: number;
};

export function parseRecordingDayStartTime(value?: string): RecordingDayStart {
  const match = /^(\d{2}):(\d{2})$/u.exec(value ?? '');
  const hour = Number(match?.[1]);
  const minute = Number(match?.[2]);

  if (!match || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return { hour: 0, minute: 0, totalMinutes: 0 };
  }

  return { hour, minute, totalMinutes: hour * 60 + minute };
}

export const recordingDayStart = parseRecordingDayStartTime(
  process.env.EXPO_PUBLIC_RECORDING_DAY_START_TIME ?? DEFAULT_RECORDING_DAY_START_TIME,
);

function createFormatter(timeZone?: string | null): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
    minute: 'numeric',
    month: 'numeric',
    ...(timeZone ? { timeZone } : {}),
    year: 'numeric',
  });
}

function getZonedDateTimeParts(date: Date, timeZone?: string | null): ZonedDateTimeParts {
  let formatter: Intl.DateTimeFormat;

  try {
    formatter = createFormatter(timeZone);
  } catch {
    formatter = createFormatter();
  }

  const formattedParts = formatter.formatToParts(date);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(formattedParts.find((part) => part.type === type)?.value);

  return {
    day: getPart('day'),
    hour: getPart('hour'),
    minute: getPart('minute'),
    month: getPart('month'),
    year: getPart('year'),
  };
}

function createDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getRecordingDateKey(
  date: Date,
  timeZone?: string | null,
  dayStart: RecordingDayStart = recordingDayStart,
): string {
  const parts = getZonedDateTimeParts(date, timeZone);
  const localMinutes = parts.hour * 60 + parts.minute;

  if (localMinutes >= dayStart.totalMinutes) {
    return createDateKey(parts.year, parts.month, parts.day);
  }

  const previousDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day - 1));
  return createDateKey(
    previousDate.getUTCFullYear(),
    previousDate.getUTCMonth() + 1,
    previousDate.getUTCDate(),
  );
}

export function getMillisecondsUntilNextMinute(date: Date): number {
  return 60_000 - (date.getSeconds() * 1_000 + date.getMilliseconds()) + 25;
}
