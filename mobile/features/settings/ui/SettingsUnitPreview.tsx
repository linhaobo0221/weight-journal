import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './SettingsUnitPreview.styles';

type Props = {
  readonly language: AppLanguage;
  readonly label: string;
  readonly value: string;
  readonly symbol: string;
  readonly descriptor: string;
};

/** 最新真实记录的单位预览；按字形宽度增长，名称可换行而不挤小数字。 */
export function SettingsUnitPreview({ language, label, value, symbol, descriptor }: Props) {
  return (
    <View style={styles.card} testID="settings-unit-preview">
      <View style={styles.labelSlot}>
        <AppText language={language} style={styles.label} accessibilityLiveRegion="polite">
          {label}
        </AppText>
      </View>

      <View style={styles.readout} accessibilityLiveRegion="polite">
        <View style={styles.amount}>
          <AppText language={language} style={styles.value} maxFontSizeMultiplier={1.5}>
            {value}
          </AppText>

          <View style={styles.unitSlot}>
            <AppText language={language} style={styles.unit} maxFontSizeMultiplier={1.5}>
              {symbol}
            </AppText>
          </View>
        </View>

        <View style={styles.descriptorSlot}>
          <AppText language={language} style={styles.descriptor}>
            {descriptor}
          </AppText>
        </View>
      </View>
    </View>
  );
}
