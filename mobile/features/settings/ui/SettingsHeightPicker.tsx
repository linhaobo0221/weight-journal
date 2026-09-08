import { ScrollView, useWindowDimensions, View } from 'react-native';
import { heightRange } from '@/features/settings/model/height';
import type { useRuler } from '@/shared/hooks/useRuler';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AnimatedReadout } from '@/shared/ui/AnimatedReadout';
import { AppText } from '@/shared/ui/AppText';
import { HeightRuler } from '@/shared/ui/HeightRuler';
import { getHeightReadoutStyles, styles } from './SettingsHeightPicker.styles';

type Props = Readonly<{
  language: AppLanguage;
  copy: Translations['settingsHeight'];
  valueCm: number;
  unselected: boolean;
  disabled: boolean;
  ruler: ReturnType<typeof useRuler>;
  onAdjust: (direction: 1 | -1) => void;
}>;

/** 沿用设置稿的左侧读数与单位基线，完整滑尺数字不与选填提示重叠。 */
export function SettingsHeightPicker({
  language,
  copy,
  valueCm,
  unselected,
  disabled,
  ruler,
  onAdjust,
}: Props) {
  const { fontScale } = useWindowDimensions();

  const readoutStyles = getHeightReadoutStyles(fontScale);

  return (
    <View style={styles.card} testID="settings-height-picker">
      <View style={styles.labelSlot}>
        <AppText language={language} style={styles.label}>
          {copy.label}
        </AppText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.readoutContent}
        style={[styles.readoutViewport, readoutStyles.viewport]}
        alwaysBounceHorizontal={false}
        contentInsetAdjustmentBehavior="never"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.readout}>
          <AnimatedReadout
            animatedProps={ruler.readoutProps}
            defaultValue={unselected ? '—' : String(valueCm)}
            style={[styles.number, readoutStyles.number]}
            testID="settings-height-readout"
          />

          <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.unit}>
            {copy.unit}
          </AppText>
        </View>
      </ScrollView>

      <View style={styles.ruler}>
        <HeightRuler
          ruler={ruler}
          language={language}
          label={copy.label}
          hint={copy.rulerHint}
          valueCm={valueCm}
          minCm={heightRange.min}
          maxCm={heightRange.max}
          valueText={unselected ? copy.unset : undefined}
          disabled={disabled}
          onAdjust={onAdjust}
        />
      </View>

      <View style={styles.hintSlot}>
        <AppText language={language} style={styles.hint}>
          {copy.hint}
        </AppText>
      </View>
    </View>
  );
}
