import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { AppText } from '@/shared/ui/AppText';
import type { useCalendarTransition } from '../hooks/useCalendarTransition';
import type { CalendarPresentation } from '../model/calendarPresentation';
import { styles } from './CalendarContent.styles';
import { CalendarGrid } from './CalendarGrid';
import { CalendarStatistics } from './CalendarStatistics';

type Props = {
  view: CalendarPresentation;
  gridStyle: ReturnType<typeof useCalendarTransition>['currentGrid'];
  active: boolean;
  enabled: boolean;
  onSelect: (date: string) => void;
};

export function CalendarContent({ view, gridStyle, active, enabled, onSelect }: Props) {
  return (
    <View>
      <View style={styles.comparisonSlot}>
        <AppText language={view.language} style={styles.comparison}>
          {view.comparison}
        </AppText>
      </View>

      <Animated.View style={gridStyle}>
        <CalendarGrid view={view} active={active} enabled={enabled} onSelect={onSelect} />
      </Animated.View>

      <View style={styles.statistics}>
        <CalendarStatistics view={view} />
      </View>
    </View>
  );
}
