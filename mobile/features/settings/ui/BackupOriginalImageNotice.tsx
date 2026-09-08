import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupOriginalImageNotice.styles';

type Props = Readonly<{ language: AppLanguage; title: string; message: string }>;

export function BackupOriginalImageNotice({ language, title, message }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.titleSlot}>
        <AppText language={language} weight="bold" style={styles.title}>
          {title}
        </AppText>
      </View>

      <AppText language={language} style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}
