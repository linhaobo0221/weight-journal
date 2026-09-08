import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useGoalReadoutStyle } from '@/features/settings/hooks/useGoalReadoutStyle';
import { goalMinTick } from '@/features/settings/model/goalWeight';
import type { useRuler } from '@/shared/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AnimatedReadout } from '@/shared/ui/AnimatedReadout';
import { AppText } from '@/shared/ui/AppText';
import { DecimalRuler } from '@/shared/ui/DecimalRuler';
import { getGoalReadoutViewportStyle, styles } from './SettingsGoalPicker.styles';

type Props = {
  readonly language: AppLanguage;
  readonly copy: Translations['settingsGoal'];
  readonly unit: string;
  readonly value: number;
  readonly maxTick: number;
  readonly unselected: boolean;
  readonly disabled: boolean;
  readonly ruler: ReturnType<typeof useRuler>;
  readonly onAdjust: (direction: 1 | -1) => void;
};

/** 只读数字与刻度共用 UI 线程值，未设置与已设置沿用同一排版。 */
export function SettingsGoalPicker({
  language,
  copy,
  unit,
  value,
  maxTick,
  unselected,
  disabled,
  ruler,
  onAdjust,
}: Props) {
  const { fontScale } = useWindowDimensions();
  const numberStyle = useGoalReadoutStyle({ text: ruler.readoutText, fontScale });

  return (
    <View style={styles.card} testID="settings-goal-picker">
      <View style={styles.labelSlot}>
        <AppText language={language} weight="medium" style={styles.label}>
          {copy.title}
        </AppText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.readoutContent}
        style={[styles.readoutViewport, getGoalReadoutViewportStyle(fontScale)]}
        alwaysBounceHorizontal={false}
        contentInsetAdjustmentBehavior="never"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.readout}>
          <AnimatedReadout
            animatedProps={ruler.readoutProps}
            defaultValue={unselected ? '—' : (value / 10).toFixed(1)}
            style={[styles.number, numberStyle]}
            testID="settings-goal-readout"
          />

          <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.unit}>
            {unit}
          </AppText>
        </View>
      </ScrollView>

      <View style={styles.ruler}>
        <DecimalRuler
          ruler={ruler}
          language={language}
          label={copy.title}
          hint={copy.rulerHint.replace('{unit}', unit)}
          unit={unit}
          value={value}
          minTick={goalMinTick}
          maxTick={maxTick}
          onAdjust={onAdjust}
          valueText={unselected ? copy.unset : undefined}
          disabled={disabled}
        />
      </View>
    </View>
  );
}
