import { Pressable, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './SettingsRow.styles';

type Props = {
  label: string;
  value: string;
  language: AppLanguage;
  valueLanguage?: AppLanguage;
  unavailableHint: string;
  testID: string;
};

/** 独立编辑页尚未接入，保持设计外观并向读屏明确不可操作。 */
export function SettingsRow({
  label,
  value,
  language,
  valueLanguage,
  unavailableHint,
  testID,
}: Props) {
  return (
    <Pressable
      disabled
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value}`.trim()}
      accessibilityHint={unavailableHint}
      accessibilityState={{ disabled: true }}
      style={styles.row}
      testID={testID}
    >
      <View style={styles.labelSlot}>
        <AppText language={language} style={styles.label}>
          {label}
        </AppText>
      </View>

      <View style={styles.valueSlot}>
        <AppText language={valueLanguage ?? language} style={styles.value}>
          {value}
        </AppText>
      </View>
    </Pressable>
  );
}
