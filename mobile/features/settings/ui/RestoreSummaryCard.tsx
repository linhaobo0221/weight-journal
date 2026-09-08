import { View } from 'react-native';
import type { RestoreSummary } from '@/features/settings/model/restoreBackup';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './RestoreSummaryCard.styles';

type Props = Readonly<{
  language: AppLanguage;
  summary: RestoreSummary;
  copy: Translations['restoreBackup'];
}>;

export function RestoreSummaryCard({ language, summary, copy }: Props) {
  const text = copy.confirm;

  const period =
    summary.firstDate && summary.lastDate
      ? `${summary.firstDate.replaceAll('-', '/')} – ${summary.lastDate.replaceAll('-', '/')}`
      : copy.runtime.empty;

  return (
    <View style={styles.card}>
      <View style={styles.labelSlot}>
        <AppText language={language} style={styles.label}>
          {text.summaryLabel}
        </AppText>
      </View>

      <View style={styles.countRow}>
        <AppText language={language} style={styles.count}>
          {String(summary.recordsCount)}
        </AppText>

        <AppText language={language} style={styles.unit}>
          {text.unit}
        </AppText>
      </View>

      <View style={styles.divider} />

      <View style={styles.details}>
        <View style={styles.row}>
          <AppText language={language} style={styles.detailLabel}>
            {text.period}
          </AppText>

          <AppText language={language} style={styles.value}>
            {period}
          </AppText>
        </View>

        <View style={styles.row}>
          <AppText language={language} style={styles.detailLabel}>
            {text.password}
          </AppText>

          <AppText language={language} weight="medium" style={styles.value}>
            {text.verified}
          </AppText>
        </View>
      </View>
    </View>
  );
}
