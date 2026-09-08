import { View } from 'react-native';
import type { useRuler } from '@/features/onboarding/hooks/useRuler';
import { HeightRuler } from '@/features/onboarding/ui/HeightRuler';
import { MeasurementReadout } from '@/features/onboarding/ui/MeasurementReadout';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './HeightPicker.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['height'];
  value: number;
  ruler: ReturnType<typeof useRuler>;
  onAdjust: (direction: 1 | -1) => void;
};

/** A display-only native readout keeps numbers in sync with the ruler on the UI thread. */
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
          value={value}
          onAdjust={onAdjust}
        />
      </View>
    </View>
  );
}
