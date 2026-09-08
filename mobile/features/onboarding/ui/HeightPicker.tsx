import { View } from 'react-native';
import { MeasurementReadout } from '@/features/onboarding/ui/MeasurementReadout';
import { heightRange } from '@/features/settings';
import type { useRuler } from '@/shared/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { HeightRuler } from '@/shared/ui/HeightRuler';
import { styles } from './HeightPicker.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['height'];
  value: number;
  ruler: ReturnType<typeof useRuler>;
  onAdjust: (direction: 1 | -1) => void;
};

/** 只读原生文字在 UI 线程随滑尺同步，避免数字晚于位置更新。 */
export function HeightPicker({ language, copy, value, ruler, onAdjust }: Props) {
  return (
    <View style={styles.card} testID="height-picker">
      <View style={styles.heading}>
        <AppText language={language} style={styles.label}>
          {copy.label}
        </AppText>
      </View>

      <View style={styles.readout}>
        <MeasurementReadout
          language={language}
          unit={copy.unit}
          value={value}
          fractionDigits={0}
          ruler={ruler}
          testID="height-readout"
        />
      </View>

      <View style={styles.ruler}>
        <HeightRuler
          ruler={ruler}
          language={language}
          label={copy.label}
          hint={copy.rulerHint}
          valueCm={value}
          minCm={heightRange.min}
          maxCm={heightRange.max}
          onAdjust={onAdjust}
        />
      </View>
    </View>
  );
}
