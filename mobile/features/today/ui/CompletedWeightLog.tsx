import type { FunctionComponent } from 'react';
import { Pressable, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import EveningRecordDot from '@/assets/icons/evening-record-dot.svg';
import MorningRecordDot from '@/assets/icons/morning-record-dot.svg';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './CompletedWeightLog.styles';

type CompletedWeightLogProps = {
  editLabel: string;
  eveningLabel: string;
  eveningWeight: string;
  fonts: LocalizedFontFamilies;
  morningLabel: string;
  morningWeight: string;
  onEveningPress: () => void;
  onMorningPress: () => void;
};

type CompletedWeightLogRowProps = {
  Dot: FunctionComponent<SvgProps>;
  fonts: LocalizedFontFamilies;
  label: string;
  editLabel: string;
  onPress: () => void;
  testID: string;
  weight: string;
};

function CompletedWeightLogRow({
  Dot,
  editLabel,
  fonts,
  label,
  onPress,
  testID,
  weight,
}: CompletedWeightLogRowProps) {
  const weightText = weight;

  return (
    <Pressable
      accessibilityLabel={`${label}, ${weightText}, ${editLabel}`}
      accessibilityRole="button"
      android_ripple={{ color: colors.controlSubtle }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      testID={testID}
    >
      <View style={styles.meta}>
        <Dot
          accessibilityElementsHidden
          height={6}
          importantForAccessibility="no-hide-descendants"
          width={6}
        />
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.label} weight="medium">
          {label}
        </ScriptAwareText>
      </View>
      <View style={styles.action}>
        <ScriptAwareText fonts={fonts} style={styles.weight} weight="medium">
          {weightText}
        </ScriptAwareText>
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
    </Pressable>
  );
}

export function CompletedWeightLog({
  editLabel,
  eveningLabel,
  eveningWeight,
  fonts,
  morningLabel,
  morningWeight,
  onEveningPress,
  onMorningPress,
}: CompletedWeightLogProps) {
  return (
    <View style={styles.container}>
      <CompletedWeightLogRow
        Dot={MorningRecordDot}
        editLabel={editLabel}
        fonts={fonts}
        label={morningLabel}
        onPress={onMorningPress}
        testID="today.morning-weight.edit"
        weight={morningWeight}
      />
      <CompletedWeightLogRow
        Dot={EveningRecordDot}
        editLabel={editLabel}
        fonts={fonts}
        label={eveningLabel}
        onPress={onEveningPress}
        testID="today.evening-weight.edit"
        weight={eveningWeight}
      />
    </View>
  );
}
