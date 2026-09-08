import { View } from 'react-native';
import BackupMark from '@/assets/settings/backup-preview-mark.svg';
import InvalidMark from '@/assets/settings/restore-invalid-mark.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './RestoreHero.styles';

type Props = Readonly<{
  language: AppLanguage;
  title: string;
  caption: string;
  invalid?: boolean;
}>;

export function RestoreHero({ language, title, caption, invalid = false }: Props) {
  return (
    <View style={[styles.card, invalid && styles.invalidCard]}>
      {invalid ? (
        <InvalidMark width={48} height={48} accessible={false} />
      ) : (
        <BackupMark width={52} height={52} accessible={false} />
      )}

      <View style={[styles.titleSlot, invalid && styles.invalidTitleSlot]}>
        <AppText language={language} weight="bold" style={[styles.title, invalid && styles.error]}>
          {title}
        </AppText>
      </View>

      <View style={[styles.captionSlot, invalid && styles.invalidCaptionSlot]}>
        <AppText language={language} style={[styles.caption, invalid && styles.invalidCaption]}>
          {caption}
        </AppText>
      </View>
    </View>
  );
}
