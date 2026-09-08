import { View } from 'react-native';
import BackupMark from '@/assets/settings/backup-mark.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupPasswordIntro.styles';

type Props = Readonly<{
  language: AppLanguage;
  title: string;
  caption: string;
  mismatch: boolean;
}>;

/** 默认与不一致状态使用各自设计文案，文字自然增高，品牌图形保持原始几何。 */
export function BackupPasswordIntro({ language, title, caption, mismatch }: Props) {
  return (
    <View style={[styles.card, mismatch && styles.mismatchCard]}>
      <View style={styles.row}>
        <View style={styles.titleSlot}>
          <AppText language={language} weight="bold" style={styles.title}>
            {title}
          </AppText>
        </View>

        {!mismatch && (
          <View
            style={styles.brand}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <BackupMark width={40} height={40} />
          </View>
        )}
      </View>

      <View style={styles.captionSlot}>
        <AppText language={language} style={[styles.caption, mismatch && styles.mismatchCaption]}>
          {caption}
        </AppText>
      </View>
    </View>
  );
}
