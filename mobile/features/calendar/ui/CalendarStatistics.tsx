import { View } from 'react-native';
import { AppText } from '@/shared/ui/AppText';
import type { CalendarPresentation } from '../model/calendarPresentation';
import { styles } from './CalendarStatistics.styles';

type Props = { view: CalendarPresentation };

export function CalendarStatistics({ view }: Props) {
  const rows = [view.statistics.slice(0, 2), view.statistics.slice(2)];

  return (
    <View style={styles.statistics} testID="calendar-statistics">
      {rows.map((row) => (
        <View key={row[0].key} style={styles.row}>
          {row.map((statistic) => (
            <View key={statistic.key} style={styles.card} testID={`calendar-stat-${statistic.key}`}>
              <View style={styles.labelSlot}>
                <AppText language={view.language} style={styles.label}>
                  {statistic.label}
                </AppText>
              </View>

              <View style={styles.valueSlot}>
                <AppText language={view.language} style={styles.value}>
                  {statistic.value}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
