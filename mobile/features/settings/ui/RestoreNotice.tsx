import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './RestoreNotice.styles';

type Props = Readonly<{
  language: AppLanguage;
  title: string;
  message: string;
  variant: 'selection' | 'confirmation' | 'error' | 'waiting';
}>;

export function RestoreNotice({ language, title, message, variant }: Props) {
  const error = variant !== 'waiting';

  return (
    <View style={[styles.card, styles[variant], error && styles.errorCard]}>
      <View style={styles.titleSlot}>
        <AppText
          language={language}
          weight="bold"
          style={[styles.title, error && styles.errorText]}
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
