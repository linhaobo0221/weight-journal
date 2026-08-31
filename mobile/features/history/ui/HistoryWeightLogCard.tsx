import { View } from 'react-native';

import { WeightPeriodBadge } from '@/features/today/ui/WeightPeriodBadge';
import type { WeightEntryPeriod } from '@/features/weight-entry/types';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { formatWeightWithUnit } from '@/shared/utils/weightUnits';

import { styles } from './HistoryWeightLogCard.styles';

type HistoryWeightLogCardProps = {
  fonts: LocalizedFontFamilies;
  helper: string;
  period: WeightEntryPeriod;
  status: string;
  timeLabel: string;
  title: string;
  weight: string;
  weightUnit: AppWeightUnit;
};

export function HistoryWeightLogCard({
  fonts,
  helper,
  period,
  status,
  timeLabel,
  title,
  weight,
  weightUnit,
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
      <ScriptAwareText
        fonts={fonts}
        style={[styles.weight, period === 'morning' && styles.morningWeight]}
        weight="bold"
      >
        {formatWeightWithUnit(weight, weightUnit)}
      </ScriptAwareText>
      <ScriptAwareText fonts={fonts} style={styles.helper}>
        {helper}
      </ScriptAwareText>
    </View>
  );
}
