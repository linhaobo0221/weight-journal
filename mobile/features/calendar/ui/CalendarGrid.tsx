import { View } from 'react-native';
import { AppText } from '@/shared/ui/AppText';
import type { CalendarPresentation } from '../model/calendarPresentation';
import { CalendarDay } from './CalendarDay';
import { styles } from './CalendarGrid.styles';

type Props = {
  view: CalendarPresentation;
  active: boolean;
  enabled: boolean;
  onSelect: (date: string) => void;
};

export function CalendarGrid({ view, active, enabled, onSelect }: Props) {
  return (
    <View style={styles.card} testID="calendar-grid">
      <View style={styles.weekdays}>
        {view.copy.weekdays.map((day) => (
          <View key={day} style={styles.weekdaySlot}>
            <AppText language={view.language} style={styles.weekday}>
              {day}
            </AppText>
          </View>
        ))}
      </View>

      {view.weeks.map((week) => (
        <View key={week[0].date} style={styles.week}>
          {week.map((cell) => (
            <CalendarDay
              key={cell.date}
              cell={cell}
              language={view.language}
              period={view.period}
              selected={cell.date === view.selectedDate}
              active={active}
              enabled={enabled}
              onSelect={onSelect}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
