import type { ComponentProps } from 'react';
import { View } from 'react-native';
import type { HistoryPresentation } from '../model/historyPresentation';
import { HistoryCalendar } from './HistoryCalendar';
import { styles } from './HistoryContent.styles';
import { HistoryList } from './HistoryList';
import { HistoryMonthControl } from './HistoryMonthControl';

type Props = {
  view: HistoryPresentation;
  active: boolean;
  enabled: boolean;
  navigation: Omit<ComponentProps<typeof HistoryMonthControl>, 'label' | 'language'>;
  onSelect: (date: string) => void;
  onOpen: (date: string) => void;
};

export function HistoryContent({ view, active, enabled, navigation, onSelect, onOpen }: Props) {
  return (
    <View style={view.mode === 'list' ? styles.list : styles.calendar}>
      <HistoryMonthControl {...navigation} language={view.language} label={view.monthLabel} />

      {view.mode === 'list' ? (
        <HistoryList view={view} enabled={enabled} onOpen={onOpen} />
      ) : (
        <HistoryCalendar
          view={view}
          enabled={enabled}
          active={active}
          onSelect={onSelect}
          onOpen={onOpen}
        />
      )}
    </View>
  );
}
