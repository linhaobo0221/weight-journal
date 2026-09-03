export type CalendarMonth = { month: number; year: number };
export type CalendarDateParts = CalendarMonth & { day: number };

export function createCalendarDateKey({ day, month, year }: CalendarDateParts): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Legacy history parsing also accepts years 0000–0099; persisted date keys do not. */
export function parseCalendarDateParts(value: string): CalendarDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()) {
    return null;
  }
  return { day, month, year };
}

/** A calendar day, independent of a device's time zone and of elapsed 24-hour durations. */
export class CalendarDay {
  readonly day: number;
  readonly month: number;
  readonly year: number;

  private constructor(date: Date) {
    this.day = date.getUTCDate();
    this.month = date.getUTCMonth() + 1;
    this.year = date.getUTCFullYear();
  }

  static fromParts({ day, month, year }: CalendarDateParts): CalendarDay {
    return new CalendarDay(new Date(Date.UTC(year, month - 1, day, 12)));
  }

  static parse(key: string): CalendarDay | null {
    const parts = parseCalendarDateParts(key);
    if (!parts) return null;
    const date = CalendarDay.fromParts(parts);
    return date.year === parts.year ? date : null;
  }

  get key(): string {
    return createCalendarDateKey(this);
  }
  get weekday(): number {
    return this.toDate().getUTCDay();
  }
  get daysInMonth(): number {
    return new Date(Date.UTC(this.year, this.month, 0)).getUTCDate();
  }
  get monthStart(): CalendarDay {
    return CalendarDay.fromParts({ ...this, day: 1 });
  }
  get monthEnd(): CalendarDay {
    return CalendarDay.fromParts({ ...this, day: this.daysInMonth });
  }

  /** Only use this UTC date for calendar formatting; record timestamps retain their real zone. */
  toDate(): Date {
    return new Date(Date.UTC(this.year, this.month - 1, this.day, 12));
  }

  shiftDays(offset: number): CalendarDay {
    return CalendarDay.fromParts({ ...this, day: this.day + offset });
  }

  monthAtOffset(offset: number): CalendarDay {
    return CalendarDay.fromParts({ day: 1, month: this.month + offset, year: this.year });
  }

  keysThrough(end: CalendarDay): readonly string[] {
    const keys: string[] = [];
    for (let date: CalendarDay = this; date.key <= end.key; date = date.shiftDays(1)) {
      keys.push(date.key);
    }
    return keys;
  }
}
