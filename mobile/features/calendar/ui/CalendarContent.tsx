import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { AppText } from '@/shared/ui/AppText';
import { EmptyMonthState } from '@/shared/ui/EmptyMonthState';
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
  onRecordToday: () => void;
};

export function CalendarContent({
  view,
  gridStyle,
  active,
  enabled,
  onSelect,
  onRecordToday,
}: Props) {
  return (
    <View>
      <View style={styles.comparisonSlot}>
        <AppText language={view.language} style={styles.comparison}>
          {view.comparison}
        </AppText>
      </View>

      {view.empty ? (
        <EmptyMonthState
          language={view.language}
          title={view.copy.emptyTitle}
          description={view.copy.emptyDescription}
          actionLabel={view.copy.recordToday}
          disabled={!enabled}
          onAction={onRecordToday}
          testID="calendar-empty"
          actionTestID="calendar-record-today"
        />
      ) : (
        <>
          <Animated.View style={gridStyle}>
            <CalendarGrid view={view} active={active} enabled={enabled} onSelect={onSelect} />
          </Animated.View>

          <View style={styles.statistics}>
            <CalendarStatistics view={view} />
          </View>
        </>
      )}
    </View>
  );
}
