import type { Href } from 'expo-router';
import { useWeightEntryPage } from '@/features/weight-entry/hooks/useWeightEntryPage';
import type { WeightEntryPeriod, WeightEntrySavePayload } from '@/features/weight-entry/types';
import { WeightEntryEditor } from '@/features/weight-entry/ui/WeightEntryEditor';
import type { AppLanguagePreference, AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { TranslationKey } from '@/shared/constants/translations';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppSaveFooter } from '@/shared/ui/AppSaveFooter';
import { AppScreen } from '@/shared/ui/AppScreen';
import { AppScrollView } from '@/shared/ui/AppScrollView';
import { getWeightUnitSymbol } from '@/shared/utils/weightUnits';

import { styles } from './WeightEntryPage.styles';

type WeightEntryPageProps = {
  languagePreference: AppLanguagePreference;
  fallbackRoute?: Href;
  initialRecordedAt?: Date;
  initialWeight?: string;
  onSave?: (payload: WeightEntrySavePayload) => Promise<void> | void;
  period: WeightEntryPeriod;
  weightUnit: AppWeightUnit;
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

export default function WeightEntryPage({
  languagePreference,
  fallbackRoute,
  initialRecordedAt,
  initialWeight,
  onSave,
  period,
  weightUnit,
}: WeightEntryPageProps) {
  const { fonts, locale, t } = useAppTranslation(languagePreference);
  const {
    canSave,
    handleBackPress,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    isSaving,
    saveError,
    timeLabel,
    weight,
  } = useWeightEntryPage(locale, weightUnit, {
    fallbackRoute,
    initialRecordedAt,
    initialWeight,
    onSave,
  });
  const copyKeys = COPY_KEYS_BY_PERIOD[period];
  const testIDPrefix = period === 'morning' ? 'morning-weight' : 'evening-weight';
  const periodAndTimeLabel = `${t(copyKeys.period)}${t('weightEntry.periodSeparator')}${timeLabel}`;
  const weightUnitSymbol = getWeightUnitSymbol(weightUnit);
  const caption = `${t(copyKeys.caption)}${copyKeys.captionMetric ? `0.1 ${weightUnitSymbol}` : ''}${copyKeys.captionSuffix ? t(copyKeys.captionSuffix) : ''}`;

  return (
    <AppScreen>
      <AppBackHeader
        accessibilityLabel={t('weightEntry.back')}
        fonts={fonts}
        onBackPress={handleBackPress}
        testID={`${testIDPrefix}.back`}
        title={t(copyKeys.title)}
      />

      <AppScrollView
        contentContainerStyle={styles.content}
        directionalLockEnabled
        style={styles.scrollView}
      >
        <WeightEntryEditor
          decimalAccessibilityLabel={t('weightEntry.decimalKey')}
          deleteAccessibilityLabel={t('weightEntry.deleteKey')}
          fonts={fonts}
          helperText={t(copyKeys.helper)}
          locale={locale}
          onDecimalPress={handleDecimalPress}
          onDeletePress={handleDeletePress}
          onDigitPress={handleDigitPress}
          period={period}
          periodAndTimeLabel={periodAndTimeLabel}
          testIDPrefix={testIDPrefix}
          unit={weightUnitSymbol}
          unsetLabel={t('weightEntry.unset')}
          weight={weight}
        />
      </AppScrollView>

      <AppSaveFooter
        caption={caption}
        disabled={!canSave || isSaving}
        fonts={fonts}
        label={t(copyKeys.save)}
        onPress={handleSavePress}
        errorMessage={saveError ? t('common.saveFailed') : null}
        errorTestID={`${testIDPrefix}.save-error`}
        testID={`${testIDPrefix}.save`}
      />
    </AppScreen>
  );
}
