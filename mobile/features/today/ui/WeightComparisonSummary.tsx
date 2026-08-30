import { Text, View } from 'react-native';

import ChangeDot from '@/assets/icons/change-dot.svg';
import OvernightDot from '@/assets/icons/overnight-dot.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './WeightComparisonSummary.styles';

type WeightComparisonSummaryProps = {
  fonts: LocalizedFontFamilies;
  note: string;
  noteWeight: 'regular' | 'medium';
  overnightFormula: string;
  overnightLabel: string;
  overnightValue: string;
  sameDayFormula: string;
  sameDayLabel: string;
  sameDayValue: string;
};

export function WeightComparisonSummary({
  fonts,
  note,
  noteWeight,
  overnightFormula,
  overnightLabel,
  overnightValue,
  sameDayFormula,
  sameDayLabel,
  sameDayValue,
}: WeightComparisonSummaryProps) {
  return (
    <View style={styles.container}>
      <View style={styles.metrics}>
        <View style={[styles.metric, styles.sameDayMetric]}>
          <View style={styles.metricHeader}>
            <ChangeDot
              accessibilityElementsHidden
              height={6}
              importantForAccessibility="no-hide-descendants"
              width={6}
            />
            <ScriptAwareText fonts={fonts} style={styles.metricLabel}>
              {sameDayLabel}
            </ScriptAwareText>
          </View>
          <Text style={[styles.metricValue, styles.sameDayValue]}>{sameDayValue}</Text>
          <ScriptAwareText fonts={fonts} style={styles.formula} weight="medium">
            {sameDayFormula}
          </ScriptAwareText>
        </View>

        <View style={[styles.metric, styles.overnightMetric]}>
          <View style={styles.metricHeader}>
            <OvernightDot
              accessibilityElementsHidden
              height={6}
              importantForAccessibility="no-hide-descendants"
              width={6}
            />
            <ScriptAwareText fonts={fonts} style={styles.metricLabel}>
              {overnightLabel}
            </ScriptAwareText>
          </View>
          <Text style={[styles.metricValue, styles.overnightValue]}>{overnightValue}</Text>
          <ScriptAwareText fonts={fonts} style={styles.formula} weight="medium">
            {overnightFormula}
          </ScriptAwareText>
        </View>
      </View>

      <ScriptAwareText fonts={fonts} style={styles.note} weight={noteWeight}>
        {note}
      </ScriptAwareText>
    </View>
  );
}
