import { TextInput, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { useRuler } from '@/features/onboarding/hooks/useRuler';
import { HeightRuler } from '@/features/onboarding/ui/HeightRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { getNumberSize, styles } from './HeightPicker.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['height'];
  value: number;
  ruler: ReturnType<typeof useRuler>;
  onAdjust: (direction: 1 | -1) => void;
};

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** A display-only native readout keeps numbers in sync with the ruler on the UI thread. */
export function HeightPicker({ language, copy, value, ruler, onAdjust }: Props) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={styles.card} testID="height-picker">
      <View style={styles.heading}>
        <AppText language={language} style={styles.label}>
          {copy.label}
        </AppText>
      </View>
      <View style={styles.readout}>
        <AnimatedTextInput
          defaultValue={String(value)}
          animatedProps={ruler.readoutProps}
          editable={false}
          focusable={false}
          showSoftInputOnFocus={false}
          contextMenuHidden
          caretHidden
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          maxFontSizeMultiplier={1.5}
          style={[styles.number, getNumberSize(fontScale)]}
          testID="height-readout"
        />
        <AppText
          accessible={false}
          language={language}
          maxFontSizeMultiplier={1.5}
          style={styles.unit}
        >
          {copy.unit}
        </AppText>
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
