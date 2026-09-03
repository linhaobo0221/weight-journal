import type { FunctionComponent } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import EveningRecordDot from '@/assets/icons/evening-record-dot.svg';
import MorningRecordDot from '@/assets/icons/morning-record-dot.svg';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { UnavailableNumericValue } from '@/shared/ui/UnavailableNumericValue';

import { styles } from './CompletedWeightLog.styles';

export type CompletedWeightLogRecord = {
  estimatedBmi: string | null;
  periodLabel: string;
  timeLabel: string;
  weightValue: string;
};

type CompletedWeightLogProps = {
  bmiUnavailableLabel: string;
  editLabel: string;
  estimatedBmiLabel: string;
  eveningRecord: CompletedWeightLogRecord;
  fonts: LocalizedFontFamilies;
  morningRecord: CompletedWeightLogRecord;
  onEveningPress: () => void;
  onMorningPress: () => void;
  weightLabel: string;
  weightUnit: string;
};

type CompletedWeightLogRowProps = Pick<
  CompletedWeightLogProps,
  'bmiUnavailableLabel' | 'editLabel' | 'estimatedBmiLabel' | 'fonts' | 'weightLabel' | 'weightUnit'
> & {
  Dot: FunctionComponent<SvgProps>;
  onPress: () => void;
  record: CompletedWeightLogRecord;
  testID: string;
};

function CompletedWeightLogRow({
  bmiUnavailableLabel,
  Dot,
  editLabel,
  estimatedBmiLabel,
  fonts,
  onPress,
  record,
  testID,
  weightLabel,
  weightUnit,
}: CompletedWeightLogRowProps) {
  const bmiValue = record.estimatedBmi ?? bmiUnavailableLabel;

  return (
    <Pressable
      accessibilityLabel={`${record.periodLabel}, ${record.timeLabel}, ${weightLabel} ${record.weightValue} ${weightUnit}, ${estimatedBmiLabel} ${bmiValue}, ${editLabel}`}
      accessibilityRole="button"
      accessible
      android_ripple={{ color: colors.controlSubtle }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      testID={testID}
    >
      <View style={styles.header}>
        <View style={styles.meta}>
          <Dot
            accessibilityElementsHidden
            height={6}
            importantForAccessibility="no-hide-descendants"
            width={6}
          />
          <ScriptAwareText fonts={fonts} style={styles.label} weight="medium">
            {record.periodLabel}
          </ScriptAwareText>
          <Text style={styles.time}>{record.timeLabel}</Text>
        </View>
        <View style={styles.action}>
          <ScriptAwareText fonts={fonts} style={styles.editLabel}>
            {editLabel}
          </ScriptAwareText>
          <ChevronRightBrandIcon
            accessibilityElementsHidden
            height={9}
            importantForAccessibility="no-hide-descendants"
            width={5}
          />
        </View>
      </View>
      <View style={styles.metrics}>
        <View style={styles.metric}>
          <ScriptAwareText fonts={fonts} style={styles.metricLabel}>
            {weightLabel}
          </ScriptAwareText>
          <Text style={styles.weight}>
            {record.weightValue}
            <ScriptAwareText fonts={fonts} style={styles.weightUnit}>
              {` ${weightUnit}`}
            </ScriptAwareText>
          </Text>
        </View>
        <View style={styles.metric}>
          <ScriptAwareText fonts={fonts} style={styles.metricLabel}>
            {estimatedBmiLabel}
          </ScriptAwareText>
          {record.estimatedBmi === null ? (
            <UnavailableNumericValue
              style={[styles.estimatedBmi, styles.unavailableBmi]}
              testID={`${testID}.estimated-bmi`}
            />
          ) : (
            <ScriptAwareText
              fonts={fonts}
              style={styles.estimatedBmi}
              testID={`${testID}.estimated-bmi`}
              weight="medium"
            >
              {bmiValue}
            </ScriptAwareText>
          )}
        </View>
      </View>
    </Pressable>
  );
}

export function CompletedWeightLog({
  bmiUnavailableLabel,
  editLabel,
  estimatedBmiLabel,
  eveningRecord,
  fonts,
  morningRecord,
  onEveningPress,
  onMorningPress,
  weightLabel,
  weightUnit,
}: CompletedWeightLogProps) {
  const rows = [
    { Dot: MorningRecordDot, onPress: onMorningPress, period: 'morning', record: morningRecord },
    { Dot: EveningRecordDot, onPress: onEveningPress, period: 'evening', record: eveningRecord },
  ];

  return (
    <View style={styles.container}>
      {rows.map(({ Dot, onPress, period, record }) => (
        <CompletedWeightLogRow
          bmiUnavailableLabel={bmiUnavailableLabel}
          Dot={Dot}
          editLabel={editLabel}
          estimatedBmiLabel={estimatedBmiLabel}
          fonts={fonts}
          key={period}
          onPress={onPress}
          record={record}
          testID={`today.${period}-weight.edit`}
          weightLabel={weightLabel}
          weightUnit={weightUnit}
        />
      ))}
    </View>
  );
}
