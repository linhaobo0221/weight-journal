type CalendarDateParts = {
  day: string;
  month: string;
  year: string;
};

function getCalendarDateParts(date: Date, timeZone?: string | null): CalendarDateParts {
  const timeZoneOption = timeZone ? { timeZone } : {};
  const formatter = new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...timeZoneOption,
  });
  const parts = formatter.formatToParts(date);

  return {
    day: parts.find((part) => part.type === 'day')?.value ?? '',
    month: parts.find((part) => part.type === 'month')?.value ?? '',
    year: parts.find((part) => part.type === 'year')?.value ?? '',
  };
}

export function isSameCalendarDay(left: Date, right: Date, timeZone?: string | null): boolean {
  try {
    const leftParts = getCalendarDateParts(left, timeZone);
    const rightParts = getCalendarDateParts(right, timeZone);

    return (
      leftParts.year === rightParts.year &&
      leftParts.month === rightParts.month &&
      leftParts.day === rightParts.day
    );
  } catch {
    const leftParts = getCalendarDateParts(left);
    const rightParts = getCalendarDateParts(right);

    return (
      leftParts.year === rightParts.year &&
      leftParts.month === rightParts.month &&
      leftParts.day === rightParts.day
    );
  }
}
