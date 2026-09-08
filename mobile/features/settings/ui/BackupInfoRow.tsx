import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupInfoRow.styles';

type Props = Readonly<{ language: AppLanguage; label: string; value: string }>;

/** 复用设置行的两列排版，只读信息不能向读屏伪装成禁用按钮。 */
export function BackupInfoRow({ language, label, value }: Props) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label} ${value}`}>
      <View style={styles.labelSlot}>
        <AppText language={language} style={styles.label}>
          {label}
        </AppText>
      </View>

      <View style={styles.valueSlot}>
        <AppText language={language} style={styles.value}>
          {value}
        </AppText>
      </View>
    </View>
  );
}
