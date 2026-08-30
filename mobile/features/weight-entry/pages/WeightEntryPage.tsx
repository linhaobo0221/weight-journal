import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useWeightEntryPage } from '@/features/weight-entry/hooks/useWeightEntryPage';
import type { WeightEntryPeriod, WeightEntrySavePayload } from '@/features/weight-entry/types';
import { WeightEntryEditor } from '@/features/weight-entry/ui/WeightEntryEditor';
import { WeightEntryFooter } from '@/features/weight-entry/ui/WeightEntryFooter';
import type { TranslationKey } from '@/shared/constants/translations';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';

import { styles } from './WeightEntryPage.styles';

type WeightEntryPageProps = {
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => void;
  period: WeightEntryPeriod;
};

type PeriodCopyKeys = {
  caption: TranslationKey;
  captionMetric?: TranslationKey;
  captionSuffix?: TranslationKey;
  helper: TranslationKey;
  period: TranslationKey;
  save: TranslationKey;
  title: TranslationKey;
};

const COPY_KEYS_BY_PERIOD: Record<WeightEntryPeriod, PeriodCopyKeys> = {
  evening: {
    caption: 'weightEntry.eveningCaption',
    helper: 'weightEntry.eveningHelper',
    period: 'weightEntry.eveningPeriod',
    save: 'weightEntry.eveningSave',
    title: 'weightEntry.eveningTitle',
  },
  morning: {
    caption: 'weightEntry.morningCaptionPrefix',
    captionMetric: 'weightEntry.morningCaptionMetric',
    captionSuffix: 'weightEntry.morningCaptionSuffix',
    helper: 'weightEntry.morningHelper',
    period: 'weightEntry.morningPeriod',
    save: 'weightEntry.morningSave',
    title: 'weightEntry.morningTitle',
  },
};

export default function WeightEntryPage({ initialWeight, onSave, period }: WeightEntryPageProps) {
  const { fonts, locale, t } = useAppTranslation();
  const {
    handleBackPress,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    timeLabel,
    weight,
  } = useWeightEntryPage(period, locale, { initialWeight, onSave });
  const copyKeys = COPY_KEYS_BY_PERIOD[period];
  const testIDPrefix = period === 'morning' ? 'morning-weight' : 'evening-weight';
  const periodAndTimeLabel = `${t(copyKeys.period)}${t('weightEntry.periodSeparator')}${timeLabel}`;

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('weightEntry.back')}
        fonts={fonts}
        onBackPress={handleBackPress}
        testID={`${testIDPrefix}.back`}
        title={t(copyKeys.title)}
      />

      <ScrollView
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <WeightEntryEditor
          decimalAccessibilityLabel={t('weightEntry.decimalKey')}
          deleteAccessibilityLabel={t('weightEntry.deleteKey')}
          fonts={fonts}
          helperText={t(copyKeys.helper)}
          onDecimalPress={handleDecimalPress}
          onDeletePress={handleDeletePress}
          onDigitPress={handleDigitPress}
          period={period}
          periodAndTimeLabel={periodAndTimeLabel}
          testIDPrefix={testIDPrefix}
          unit={t('weightEntry.unit')}
          weight={weight}
        />
      </ScrollView>

      <WeightEntryFooter
        captionMetric={copyKeys.captionMetric ? t(copyKeys.captionMetric) : undefined}
        captionPrefix={t(copyKeys.caption)}
        captionSuffix={copyKeys.captionSuffix ? t(copyKeys.captionSuffix) : undefined}
        fonts={fonts}
        label={t(copyKeys.save)}
        onPress={handleSavePress}
        testID={`${testIDPrefix}.save`}
      />
    </SafeAreaView>
  );
}
