import { View } from 'react-native';
import BackupMark from '@/assets/settings/backup-preview-mark.svg';
import type { BackupSummary } from '@/features/settings/model/backupData';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupPreviewCard.styles';

type Props = Readonly<{
  language: AppLanguage;
  copy: Translations['backupCreation']['preview'];
  summary: BackupSummary;
}>;

/** 只展示冻结快照的摘要；点击保存之前不创建 PNG 或相册文件。 */
export function BackupPreviewCard({ language, copy, summary }: Props) {
  return (
    <View style={styles.card} testID="backup-preview-card">
      <View style={styles.header}>
        <BackupMark width={44} height={44} accessible={false} />

        <View style={styles.headerCopy}>
          <View style={styles.titleSlot}>
            <AppText language={language} weight="bold" style={styles.title}>
              {copy.brandTitle}
            </AppText>
          </View>

          <View style={styles.typeSlot}>
            <AppText language={language} style={styles.type}>
              {copy.imageType}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.rule} />

      <View style={styles.countRow}>
        <AppText language={language} style={styles.count}>
          {String(summary.recordsCount)}
        </AppText>

        <View style={styles.countLabelSlot}>
          <AppText language={language} style={styles.countLabel}>
            {copy.countLabel}
          </AppText>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.dateSlot}>
          <AppText language={language} style={styles.date}>
            {summary.createdAtLabel}
          </AppText>
        </View>

        <View style={styles.encryptedSlot}>
          <AppText language={language} style={styles.encrypted}>
            {copy.encrypted}
          </AppText>
        </View>
      </View>
    </View>
  );
}
