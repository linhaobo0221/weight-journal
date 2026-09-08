import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupPasswordNotice.styles';

type Props = Readonly<{
  language: AppLanguage;
  title: string;
  message: string;
  error?: boolean;
}>;

/** 口令说明与错误说明共用源稿的文字槽及留白，不锁定多行文字高度。 */
export function BackupPasswordNotice({ language, title, message, error = false }: Props) {
  return (
    <View style={[styles.card, error && styles.errorCard]}>
      <View style={styles.titleSlot}>
        <AppText
          language={language}
          weight="bold"
          style={[styles.title, error && styles.errorText]}
          accessibilityRole={error ? 'alert' : undefined}
          accessibilityLiveRegion={error ? 'polite' : undefined}
        >
          {title}
        </AppText>
      </View>

      <AppText language={language} style={[styles.message, error && styles.errorText]}>
        {message}
      </AppText>
    </View>
  );
}
