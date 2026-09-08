import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './HeightAbout.styles';

type Props = { language: AppLanguage; copy: Translations['height'] };

export function HeightAbout({ language, copy }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.titleBox}>
        <AppText language={language} weight="medium" style={styles.title}>
          {copy.aboutTitle}
        </AppText>
      </View>

      <View style={styles.formulaBox}>
        <AppText language={language} style={styles.formula}>
          {copy.formula}
        </AppText>
      </View>

      <View style={styles.aboutBox}>
        <AppText language={language} style={styles.about}>
          {copy.about}
        </AppText>
      </View>
    </View>
  );
}
