import { View } from 'react-native';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import BackupMark from '@/assets/settings/backup-preview-mark.svg';
import type { RestoreSummary } from '@/features/settings/model/restoreBackup';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './RestoreResultCards.styles';

type Props = Readonly<{
  language: AppLanguage;
  summary: RestoreSummary;
  copy: Translations['restoreBackup']['success'];
}>;

export function RestoreResultCards({ language, summary, copy }: Props) {
  return (
    <View style={styles.cards}>
      <View style={styles.hero}>
        <View style={styles.brand}>
          <BackupMark width={56} height={56} accessible={false} />
        </View>

        <View style={styles.heroLabelSlot}>
          <AppText language={language} style={styles.heroLabel}>
            {copy.heroLabel}
          </AppText>
        </View>

        <AppText language={language} style={styles.total}>
          {String(summary.recordsCount)}
        </AppText>

        <View style={styles.heroUnitSlot}>
          <AppText language={language} style={styles.heroUnit}>
            {copy.unit}
          </AppText>
        </View>
      </View>

      <View style={styles.counts}>
        {(['morning', 'evening'] as const).map((period) => (
          <View key={period} style={[styles.countCard, styles[period]]}>
            <View style={styles.periodHeading}>
              <View style={styles.icon}>
                {period === 'morning' ? (
                  <SunIcon width={20} height={20} />
                ) : (
                  <MoonIcon width={20} height={20} />
                )}
              </View>

              <AppText language={language} style={styles.periodLabel}>
                {copy[period]}
              </AppText>
            </View>

            <View style={styles.countRow}>
              <AppText language={language} style={styles.count}>
                {String(period === 'morning' ? summary.morningCount : summary.eveningCount)}
              </AppText>

              <AppText language={language} style={styles.countUnit}>
                {copy.countUnit}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
