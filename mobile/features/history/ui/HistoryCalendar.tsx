import { Pressable, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { HistoryDayRecord } from '@/features/history/types';
import {
  type CalendarMonth,
  createHistoryDateKey,
  formatHistoryDatePrimary,
  formatHistoryDateWeekday,
  getCalendarMonthCells,
  getHistoryWeekdayLabels,
} from '@/features/history/utils/historyDates';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HistoryCalendar.styles';
import { HistoryMonthHeader } from './HistoryMonthHeader';

type HistoryCalendarProps = {
  eveningLegend: string;
  fonts: LocalizedFontFamilies;
  locale: AppLocale;
  month: CalendarMonth;
  monthLabel: string;
  morningLegend: string;
  notRecordedLabel: string;
  nextMonthAccessibilityLabel: string;
  onNextMonth: () => void;
  onPreviousMonth: () => void;
  onSelectDate: (dateKey: string) => void;
  previousMonthAccessibilityLabel: string;
  recordedLabel: string;
  records: readonly HistoryDayRecord[];
  selectedDateKey: string | null;
  selectedLegend: string;
};

type RecordMarkerProps = {
  hasEvening: boolean;
  hasMorning: boolean;
};

function RecordMarker({ hasEvening, hasMorning }: RecordMarkerProps) {
  if (!hasEvening && !hasMorning) {
    return <View style={styles.markerPlaceholder} />;
  }

  return (
    <Svg aria-hidden height={4} viewBox="0 0 14 4" width={14}>
      {hasMorning ? (
        <Circle cx={hasEvening ? 4 : 7} cy={2} fill={colors.morningAccent} r={2} />
      ) : null}
      {hasEvening ? (
        <Circle cx={hasMorning ? 10 : 7} cy={2} fill={colors.eveningAccent} r={2} />
      ) : null}
    </Svg>
  );
}

export function HistoryCalendar({
  eveningLegend,
  fonts,
  locale,
  month,
  monthLabel,
  morningLegend,
  notRecordedLabel,
  nextMonthAccessibilityLabel,
  onNextMonth,
  onPreviousMonth,
  onSelectDate,
  previousMonthAccessibilityLabel,
  recordedLabel,
  records,
  selectedDateKey,
  selectedLegend,
}: HistoryCalendarProps) {
  const recordByDate = new Map(records.map((record) => [record.dateKey, record]));
  const weekdayLabels = getHistoryWeekdayLabels(locale);
  const cells = getCalendarMonthCells(month);
  const keyedCells = cells.map((day, position) => ({
    day,
    key: day === null ? `empty-${month.year}-${month.month}-${position}` : `day-${day}`,
  }));
  const selectedDay = selectedDateKey?.slice(-2).replace(/^0/u, '') ?? '';
  let selectedDescription = `${selectedDay} ${selectedLegend}`;

  if (locale === APP_LOCALES.JAPANESE) {
    selectedDescription = `${selectedDay}${selectedLegend}`;
  } else if (locale === APP_LOCALES.CHINESE) {
    selectedDescription = `${selectedDay}日${selectedLegend}`;
  }

  return (
    <View style={styles.container}>
      <HistoryMonthHeader
        fonts={fonts}
        label={monthLabel}
        nextAccessibilityLabel={nextMonthAccessibilityLabel}
        onNext={onNextMonth}
        onPrevious={onPreviousMonth}
        previousAccessibilityLabel={previousMonthAccessibilityLabel}
      />
      <View style={styles.weekdays}>
        {weekdayLabels.map((label) => (
          <ScriptAwareText fonts={fonts} key={label} style={styles.weekday}>
            {label}
          </ScriptAwareText>
        ))}
      </View>

      <View style={styles.grid}>
        {keyedCells.map(({ day, key }) => {
          if (day === null) {
            return <View key={key} style={styles.dayCell} />;
          }

          const dateKey = createHistoryDateKey({ day, month: month.month, year: month.year });
          const record = recordByDate.get(dateKey);
          const selected = dateKey === selectedDateKey;
          const hasMorning = Boolean(record?.morningRecord);
          const hasEvening = Boolean(record?.eveningRecord);
          const accessibilityLabel = `${formatHistoryDatePrimary(dateKey, locale)}, ${formatHistoryDateWeekday(dateKey, locale)}, ${morningLegend} ${hasMorning ? recordedLabel : notRecordedLabel}, ${eveningLegend} ${hasEvening ? recordedLabel : notRecordedLabel}`;

          return (
            <Pressable
              accessibilityLabel={accessibilityLabel}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={dateKey}
              onPress={() => onSelectDate(dateKey)}
              style={({ pressed }) => [styles.dayCell, pressed && styles.dayCellPressed]}
              testID={`history.calendar.day-${dateKey}`}
            >
              <View style={[styles.dayContent, selected && styles.dayContentSelected]}>
                <ScriptAwareText
                  fonts={fonts}
                  style={[styles.dayLabel, selected && styles.dayLabelSelected]}
                  weight={selected ? 'medium' : 'regular'}
                >
                  {String(day)}
                </ScriptAwareText>
                <RecordMarker hasEvening={hasEvening} hasMorning={hasMorning} />
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.morningDot]} />
          <ScriptAwareText fonts={fonts} style={styles.legendLabel}>
            {morningLegend}
          </ScriptAwareText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.eveningDot]} />
          <ScriptAwareText fonts={fonts} style={styles.legendLabel}>
            {eveningLegend}
          </ScriptAwareText>
        </View>
        {selectedDateKey ? (
          <ScriptAwareText fonts={fonts} style={styles.legendLabel}>
            {selectedDescription}
          </ScriptAwareText>
        ) : null}
      </View>
    </View>
  );
}
