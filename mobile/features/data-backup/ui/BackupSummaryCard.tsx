import { View } from 'react-native';

import type { BackupSummary } from '@/features/data-backup/backupImageModule';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import type { AppLocale } from '@/shared/constants/translations';
import type { Translate } from '@/shared/hooks/useAppTranslation';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { formatDisplayDateKey, formatDisplayDateTime } from '@/shared/utils/formatDisplayDate';

import { styles } from './BackupSummaryCard.styles';

type BackupSummaryCardProps = {
  fonts: LocalizedFontFamilies;
  locale: AppLocale;
  summary: BackupSummary;
  t: Translate;
  title: string;
};

export function BackupSummaryCard({ fonts, locale, summary, t, title }: BackupSummaryCardProps) {
  const recordText =
    summary.recordCount === 0
      ? t('backupCommon.noRecords')
      : t('backupCommon.recordCount', { count: summary.recordCount });
  const dateRangeText =
    summary.startDateKey && summary.endDateKey
      ? t('backupCommon.dateRange', {
          end: formatDisplayDateKey(summary.endDateKey, locale),
          start: formatDisplayDateKey(summary.startDateKey, locale),
        })
      : null;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.statusDot} />
        <ScriptAwareText fonts={fonts} style={styles.title} weight="medium">
          {title}
        </ScriptAwareText>
      </View>
      <ScriptAwareText fonts={fonts} style={styles.primaryValue} weight="medium">
        {recordText}
      </ScriptAwareText>
      {dateRangeText ? (
        <ScriptAwareText fonts={fonts} style={styles.meta}>
          {dateRangeText}
        </ScriptAwareText>
      ) : null}
      <ScriptAwareText fonts={fonts} style={styles.meta}>
        {t('backupCommon.exportedAt', {
          date: formatDisplayDateTime(summary.exportedAt, locale),
        })}
      </ScriptAwareText>
    </View>
  );
}
