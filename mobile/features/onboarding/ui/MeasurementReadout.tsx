import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useMeasurementReadoutStyle } from '@/features/onboarding/hooks/useMeasurementReadoutStyle';
import type { useRuler } from '@/shared/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import { AnimatedReadout } from '@/shared/ui/AnimatedReadout';
import { AppText } from '@/shared/ui/AppText';
import { getReadoutSize, styles } from './MeasurementReadout.styles';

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
  const { fontScale } = useWindowDimensions();

  const [width, setWidth] = useState(0);

  const numberStyle = useMeasurementReadoutStyle({
    tick: ruler.selectedTick,
    fractionDigits,
    fontScale,
    width,
  });

  return (
    <View
      style={[styles.readout, getReadoutSize(fontScale)]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <View style={styles.row}>
        <View style={styles.side} />

        <AnimatedReadout
          defaultValue={(value / 10 ** fractionDigits).toFixed(fractionDigits)}
          animatedProps={ruler.readoutProps}
          style={[styles.number, numberStyle]}
          testID={testID}
        />

        <AppText
          accessible={false}
          language={language}
          maxFontSizeMultiplier={1.5}
          numberOfLines={1}
          style={styles.unit}
        >
          {unit}
        </AppText>
      </View>
    </View>
  );
}
