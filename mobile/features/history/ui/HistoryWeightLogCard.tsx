import { View } from 'react-native';

import { WeightPeriodBadge } from '@/features/today/ui/WeightPeriodBadge';
import type { AppWeightPeriod, AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { formatWeightWithUnit } from '@/shared/utils/weightUnits';

import { styles } from './HistoryWeightLogCard.styles';

type HistoryWeightLogCardProps = {
  estimatedBmiText: string;
  heightAtEntryText: string;
  fonts: LocalizedFontFamilies;
  helper?: string;
  period: AppWeightPeriod;
  status: string;
  timeLabel: string;
  title: string;
  weight: string;
  weightUnit: AppWeightUnit;
};

export function HistoryWeightLogCard({
  estimatedBmiText,
  heightAtEntryText,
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
      <ScriptAwareText fonts={fonts} style={styles.weight} weight="bold">
        {formatWeightWithUnit(weight, weightUnit)}
      </ScriptAwareText>
      <View style={styles.bmiRow}>
        <ScriptAwareText
          fonts={fonts}
          style={styles.estimatedBmi}
          standardizeUnavailableValue
          testID={`history-detail.${period}.estimated-bmi`}
        >
          {estimatedBmiText}
        </ScriptAwareText>
        <ScriptAwareText fonts={fonts} style={styles.helper}>
          {heightAtEntryText}
        </ScriptAwareText>
      </View>
      {helper ? (
        <ScriptAwareText fonts={fonts} style={styles.helper}>
          {helper}
        </ScriptAwareText>
      ) : null}
    </View>
  );
}
