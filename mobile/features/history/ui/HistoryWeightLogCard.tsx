import { Text, View } from 'react-native';

import { WeightPeriodBadge } from '@/features/today/ui/WeightPeriodBadge';
import type { WeightEntryPeriod } from '@/features/weight-entry/types';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HistoryWeightLogCard.styles';

type HistoryWeightLogCardProps = {
  fonts: LocalizedFontFamilies;
  helper: string;
  period: WeightEntryPeriod;
  status: string;
  timeLabel: string;
  title: string;
  weight: string;
};

export function HistoryWeightLogCard({
  fonts,
  helper,
  period,
  status,
  timeLabel,
  title,
  weight,
}: HistoryWeightLogCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <WeightPeriodBadge period={period} />
        <View style={styles.headerCopy}>
          <ScriptAwareText fonts={fonts} style={styles.title} weight="medium">
            {title}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.meta}>
            {`${timeLabel} · ${status}`}
          </ScriptAwareText>
        </View>
      </View>
      <Text style={[styles.weight, period === 'morning' && styles.morningWeight]}>
        {`${weight} kg`}
      </Text>
      <ScriptAwareText fonts={fonts} style={styles.helper}>
        {helper}
      </ScriptAwareText>
    </View>
  );
}
