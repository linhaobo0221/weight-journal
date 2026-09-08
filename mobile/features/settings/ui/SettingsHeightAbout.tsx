import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './SettingsHeightAbout.styles';

type Props = Readonly<{
  language: AppLanguage;
  copy: Translations['settingsHeight'];
  clearPending: boolean;
}>;

/** 说明跟随真实换行自然增高，清除待保存提示复用原说明位置。 */
export function SettingsHeightAbout({ language, copy, clearPending }: Props) {
  return (
    <View style={styles.card} testID="settings-height-about">
      <View style={styles.titleSlot}>
        <AppText language={language} weight="medium" style={styles.title}>
          {copy.aboutTitle}
        </AppText>
      </View>

      <AppText language={language} style={styles.body}>
        {copy.aboutBody}
      </AppText>

      <AppText language={language} style={styles.effect} accessibilityLiveRegion="polite">
        {clearPending ? copy.clearPending : copy.clearEffect}
      </AppText>
    </View>
  );
}
