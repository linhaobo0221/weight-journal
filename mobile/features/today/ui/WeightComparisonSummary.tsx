import { View } from 'react-native';

import ChangeDot from '@/assets/icons/change-dot.svg';
import OvernightDot from '@/assets/icons/overnight-dot.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './WeightComparisonSummary.styles';

type WeightComparisonSummaryProps = {
  allowNoteWrap?: boolean;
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
  allowNoteWrap = false,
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
    <View style={[styles.container, allowNoteWrap && styles.containerWithWrappedNote]}>
      <View style={styles.metrics}>
        <View style={[styles.metric, styles.sameDayMetric]}>
          <View style={styles.metricHeader}>
            <ChangeDot aria-hidden height={6} width={6} />
            <ScriptAwareText fonts={fonts} style={styles.metricLabel}>
              {sameDayLabel}
            </ScriptAwareText>
          </View>
          <ScriptAwareText
            fonts={fonts}
            style={[styles.metricValue, styles.sameDayValue]}
            weight="medium"
          >
            {sameDayValue}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.formula} weight="medium">
            {sameDayFormula}
          </ScriptAwareText>
        </View>

        <View style={[styles.metric, styles.overnightMetric]}>
          <View style={styles.metricHeader}>
            <OvernightDot aria-hidden height={6} width={6} />
            <ScriptAwareText fonts={fonts} style={styles.metricLabel}>
              {overnightLabel}
            </ScriptAwareText>
          </View>
          <ScriptAwareText
            fonts={fonts}
            style={[styles.metricValue, styles.overnightValue]}
            weight="medium"
          >
            {overnightValue}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.formula} weight="medium">
            {overnightFormula}
          </ScriptAwareText>
        </View>
      </View>

      <ScriptAwareText
        fonts={fonts}
        style={[styles.note, allowNoteWrap && styles.wrappedNote]}
        weight={noteWeight}
      >
        {note}
      </ScriptAwareText>
    </View>
  );
}
