import { View } from 'react-native';
import type { useRuler } from '@/features/onboarding/hooks/useRuler';
import { GoalRuler } from '@/features/onboarding/ui/GoalRuler';
import { MeasurementReadout } from '@/features/onboarding/ui/MeasurementReadout';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './GoalPicker.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['goal'];
  unit: string;
  value: number;
  maxTick: number;
  ruler: ReturnType<typeof useRuler>;
  onAdjust: (direction: 1 | -1) => void;
};

/** Preserve the Figma goal card while replacing manual input with a unit-aware ruler. */
export function GoalPicker({ language, copy, unit, value, maxTick, ruler, onAdjust }: Props) {
  return (
    <View style={styles.card} testID="goal-picker">
      <View style={styles.heading}>
        <AppText language={language} style={styles.label}>
          {copy.label}
        </AppText>
      </View>

      <View style={styles.readout}>
        <MeasurementReadout
          language={language}
          unit={unit}
          value={value}
          fractionDigits={1}
          ruler={ruler}
          testID="goal-readout"
        />
      </View>

      <View style={styles.ruler}>
        <GoalRuler
          ruler={ruler}
          language={language}
          label={copy.label}
          hint={copy.rulerHint.replace('{unit}', unit)}
          unit={unit}
          value={value}
          maxTick={maxTick}
          onAdjust={onAdjust}
        />
      </View>
    </View>
  );
}
