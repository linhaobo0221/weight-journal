import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HistoryMonthTableHeader.styles';

type HistoryMonthTableHeaderProps = {
  dateLabel: string;
  differenceLabel: string;
  eveningLabel: string;
  fonts: LocalizedFontFamilies;
  morningLabel: string;
};

export function HistoryMonthTableHeader({
  dateLabel,
  differenceLabel,
  eveningLabel,
  fonts,
  morningLabel,
}: HistoryMonthTableHeaderProps) {
  return (
    <View style={styles.container}>
      <ScriptAwareText fonts={fonts} style={styles.dateLabel}>
        {dateLabel}
      </ScriptAwareText>
      <ScriptAwareText fonts={fonts} style={styles.weightLabel}>
        {morningLabel}
      </ScriptAwareText>
      <ScriptAwareText fonts={fonts} style={styles.weightLabel}>
        {eveningLabel}
      </ScriptAwareText>
      <ScriptAwareText fonts={fonts} style={styles.differenceLabel}>
        {differenceLabel}
      </ScriptAwareText>
      <View style={styles.chevronSpacer} />
    </View>
  );
}
