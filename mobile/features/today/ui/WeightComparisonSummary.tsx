import { View } from 'react-native';

import ChangeDot from '@/assets/icons/change-dot.svg';
import NeutralChangeDot from '@/assets/icons/neutral-change-dot.svg';
import OvernightDot from '@/assets/icons/overnight-dot.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import type { WeightDeltaTone } from '@/shared/utils/weightDeltaTone';

import { styles } from './WeightComparisonSummary.styles';

type WeightComparisonSummaryProps = {
  allowNoteWrap?: boolean;
  fonts: LocalizedFontFamilies;
  note: string;
  noteWeight: 'regular' | 'medium';
  overnightFormula: string;
  overnightLabel: string;
  overnightTone: WeightDeltaTone;
  overnightValue: string;
  sameDayFormula: string;
  sameDayLabel: string;
  sameDayTone: WeightDeltaTone;
  sameDayValue: string;
};

function ToneDot({ tone }: { tone: WeightDeltaTone }) {
  const Dot =
    tone === 'increase' ? ChangeDot : tone === 'decrease' ? OvernightDot : NeutralChangeDot;

  return <Dot aria-hidden height={6} width={6} />;
}

function getMetricStyle(tone: WeightDeltaTone) {
  return tone === 'increase'
    ? styles.metricIncrease
    : tone === 'decrease'
      ? styles.metricDecrease
      : styles.metricNeutral;
}

function getValueStyle(tone: WeightDeltaTone) {
  return tone === 'increase'
    ? styles.valueIncrease
    : tone === 'decrease'
      ? styles.valueDecrease
      : styles.valueNeutral;
}

export function WeightComparisonSummary({
  allowNoteWrap = false,
  fonts,
  note,
  noteWeight,
  overnightFormula,
  overnightLabel,
  overnightTone,
  overnightValue,
  sameDayFormula,
  sameDayLabel,
  sameDayTone,
  sameDayValue,
}: WeightComparisonSummaryProps) {
  return (
    <View style={[styles.container, allowNoteWrap && styles.containerWithWrappedNote]}>
      <View style={styles.metrics}>
        <View style={[styles.metric, getMetricStyle(sameDayTone)]}>
          <View style={styles.metricHeader}>
            <ToneDot tone={sameDayTone} />
            <ScriptAwareText fonts={fonts} style={styles.metricLabel}>
              {sameDayLabel}
            </ScriptAwareText>
          </View>
          <ScriptAwareText
            fonts={fonts}
            style={[styles.metricValue, getValueStyle(sameDayTone)]}
            weight="medium"
          >
            {sameDayValue}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.formula} weight="medium">
            {sameDayFormula}
          </ScriptAwareText>
        </View>

        <View style={[styles.metric, getMetricStyle(overnightTone)]}>
          <View style={styles.metricHeader}>
            <ToneDot tone={overnightTone} />
            <ScriptAwareText fonts={fonts} style={styles.metricLabel}>
              {overnightLabel}
            </ScriptAwareText>
          </View>
          <ScriptAwareText
            fonts={fonts}
            style={[styles.metricValue, getValueStyle(overnightTone)]}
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
