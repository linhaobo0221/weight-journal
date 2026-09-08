import { useState } from 'react';
import { TextInput, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useMeasurementReadoutStyle } from '@/features/onboarding/hooks/useMeasurementReadoutStyle';
import type { useRuler } from '@/features/onboarding/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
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

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** A native baseline aligns the unit; equal side slots keep the number itself centered. */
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

  const numberStyle = useMeasurementReadoutStyle(
    ruler.selectedTick,
    fractionDigits,
    fontScale,
    width,
  );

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

        <AnimatedTextInput
          defaultValue={(value / 10 ** fractionDigits).toFixed(fractionDigits)}
          animatedProps={ruler.readoutProps}
          editable={false}
          focusable={false}
          showSoftInputOnFocus={false}
          contextMenuHidden
          caretHidden
          accessible={false}
          allowFontScaling={false}
          underlineColorAndroid="transparent"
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
