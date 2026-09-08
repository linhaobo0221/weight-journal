import { View } from 'react-native';
import PrivacyMark from '@/assets/settings/privacy-mark.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './PrivacyHero.styles';

type Props = Readonly<{
  language: AppLanguage;
  title: string;
  caption: string;
}>;

/** 标题与原始图形各自保留空间，字号变化时由内容撑开卡片。 */
export function PrivacyHero({ language, title, caption }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.titleSlot}>
          <AppText language={language} weight="bold" style={styles.title}>
            {title}
          </AppText>
        </View>

        <PrivacyMark width={52} height={52} style={styles.mark} accessible={false} />
      </View>

      <View style={styles.captionSlot}>
        <AppText language={language} style={styles.caption}>
          {caption}
        </AppText>
      </View>
    </View>
  );
}
