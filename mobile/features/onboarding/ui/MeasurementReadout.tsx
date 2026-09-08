import { ScrollView, View } from 'react-native';
import { useMeasurementReadoutStyle } from '@/features/onboarding/hooks/useMeasurementReadoutStyle';
import type { useRuler } from '@/shared/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import { AnimatedReadout } from '@/shared/ui/AnimatedReadout';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './MeasurementReadout.styles';

type Props = {
  language: AppLanguage;
  unit: string;
  value: number;
  fractionDigits: 0 | 1;
  ruler: ReturnType<typeof useRuler>;
  testID: string;
};

/** 单位按原生文字基线对齐；左右等宽槽位保证数值自身居中。 */
export function MeasurementReadout({
  language,
  unit,
  value,
  fractionDigits,
  ruler,
  testID,
}: Props) {
  const numberStyle = useMeasurementReadoutStyle({
    tick: ruler.selectedTick,
    fractionDigits,
  });

  return (
    <ScrollView
      horizontal
      style={styles.readout}
      contentContainerStyle={styles.readoutContent}
      alwaysBounceHorizontal={false}
      showsHorizontalScrollIndicator={false}
      contentInsetAdjustmentBehavior="never"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.row}>
        <View style={styles.side} />

        <AnimatedReadout
          defaultValue={(value / 10 ** fractionDigits).toFixed(fractionDigits)}
          animatedProps={ruler.readoutProps}
          style={[styles.number, numberStyle]}
          testID={testID}
        />

        <AppText accessible={false} language={language} numberOfLines={1} style={styles.unit}>
          {unit}
        </AppText>
      </View>
    </ScrollView>
  );
}
