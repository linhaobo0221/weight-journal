import { useState } from 'react';
import { TextInput, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import GoalEmblem from '@/assets/onboarding/goal-emblem.svg';
import { useGoalReadoutStyle } from '@/features/onboarding/hooks/useGoalRulerArtwork';
import type { useRuler } from '@/features/onboarding/hooks/useRuler';
import { goalTicksPerUnit } from '@/features/onboarding/model/goalWeight';
import { GoalRuler } from '@/features/onboarding/ui/GoalRuler';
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

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** Preserve the Figma goal card while replacing manual input with a unit-aware ruler. */
export function GoalPicker({ language, copy, unit, value, maxTick, ruler, onAdjust }: Props) {
  const { fontScale } = useWindowDimensions();
  const [readoutWidth, setReadoutWidth] = useState(0);
  const numberStyle = useGoalReadoutStyle(ruler.selectedTick, fontScale, readoutWidth);
  return (
    <View style={styles.card} testID="goal-picker">
      <GoalEmblem width={84} height={72} style={styles.emblem} accessible={false} />
      <AppText language={language} style={styles.label}>
        {copy.label}
      </AppText>
      <View
        style={styles.readout}
        onLayout={(event) => setReadoutWidth(event.nativeEvent.layout.width)}
      >
        <AnimatedTextInput
          defaultValue={(value / goalTicksPerUnit).toFixed(1)}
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
          allowFontScaling={false}
          underlineColorAndroid="transparent"
          style={[styles.number, numberStyle]}
          testID="goal-readout"
        />
        <AppText
          accessible={false}
          language={language}
          maxFontSizeMultiplier={1.5}
          style={styles.unit}
        >
          {unit}
        </AppText>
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
