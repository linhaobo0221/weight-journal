import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './LanguageGreeting.styles';

export function LanguageGreeting({
  language,
  copy,
}: {
  language: AppLanguage;
  copy: Translations['language'];
}) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <AppText language={language} weight="bold" style={styles.greeting}>
          {copy.greeting}
        </AppText>

        <View style={styles.badgeBox}>
          <AppText language={language} style={styles.badge}>
            {copy.currentLanguage}
          </AppText>
        </View>
      </View>

      <View style={styles.descriptionBox}>
        <AppText language={language} style={styles.description}>
          {copy.description}
        </AppText>
      </View>
    </View>
  );
}
