import { View } from 'react-native';
import { getWeightPreview } from '@/features/onboarding/model/weightUnit';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import type { WeightUnit } from '@/shared/utils/weight';
import { styles } from './UnitPreview.styles';

type Props = { language: AppLanguage; label: string; unit: WeightUnit; symbol: string };

/** Convert one Figma example while keeping its numeric baseline and unit together. */
export function UnitPreview({ language, label, unit, symbol }: Props) {
  return (
    <View style={styles.card} testID="unit-preview">
      <View style={styles.labelBox}>
        <AppText language={language} style={styles.label}>
          {label}
        </AppText>
      </View>

      <View style={styles.readout} accessibilityLiveRegion="polite">
        <AppText language={language} style={styles.value}>
          {getWeightPreview(unit)}
        </AppText>

        <AppText language={language} style={styles.unit}>
          {symbol}
        </AppText>
      </View>
    </View>
  );
}
