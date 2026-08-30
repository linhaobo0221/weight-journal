import type { FunctionComponent } from 'react';
import { Text, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import EveningRecordDot from '@/assets/icons/evening-record-dot.svg';
import MorningRecordDot from '@/assets/icons/morning-record-dot.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './CompletedWeightLog.styles';

type CompletedWeightLogProps = {
  eveningLabel: string;
  eveningWeight: string;
  fonts: LocalizedFontFamilies;
  morningLabel: string;
  morningWeight: string;
};

type CompletedWeightLogRowProps = {
  Dot: FunctionComponent<SvgProps>;
  fonts: LocalizedFontFamilies;
  label: string;
  weight: string;
};

function CompletedWeightLogRow({ Dot, fonts, label, weight }: CompletedWeightLogRowProps) {
  const weightText = `${weight} kg`;

  return (
    <View accessibilityLabel={`${label}, ${weightText}`} accessible style={styles.row}>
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
      <Text style={styles.weight}>{weightText}</Text>
    </View>
  );
}

export function CompletedWeightLog({
  eveningLabel,
  eveningWeight,
  fonts,
  morningLabel,
  morningWeight,
}: CompletedWeightLogProps) {
  return (
    <View style={styles.container}>
      <CompletedWeightLogRow
        Dot={MorningRecordDot}
        fonts={fonts}
        label={morningLabel}
        weight={morningWeight}
      />
      <CompletedWeightLogRow
        Dot={EveningRecordDot}
        fonts={fonts}
        label={eveningLabel}
        weight={eveningWeight}
      />
    </View>
  );
}
