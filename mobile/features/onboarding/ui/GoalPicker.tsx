import { View } from 'react-native';
import { MeasurementReadout } from '@/features/onboarding/ui/MeasurementReadout';
import { goalMinTick } from '@/features/settings';
import type { useRuler } from '@/shared/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { DecimalRuler } from '@/shared/ui/DecimalRuler';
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

/** 目标卡片沿用 Figma 布局，使用支持当前单位的滑尺完成选择。 */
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
        <DecimalRuler
          ruler={ruler}
          language={language}
          label={copy.label}
          hint={copy.rulerHint.replace('{unit}', unit)}
          unit={unit}
          value={value}
          minTick={goalMinTick}
          maxTick={maxTick}
          onAdjust={onAdjust}
        />
      </View>
    </View>
  );
}
