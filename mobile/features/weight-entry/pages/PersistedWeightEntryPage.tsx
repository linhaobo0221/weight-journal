import type { Href } from 'expo-router';
import { useCallback } from 'react';

import type { WeightEntryPeriod, WeightEntrySavePayload } from '@/features/weight-entry/types';
import { appDataRepository } from '@/infra/app-data/appDataRepository';
import { useAppDayRecordsQuery } from '@/shared/hooks/app-data/useAppDayRecordsQuery';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { getEffectiveWeightUnit } from '@/shared/utils/weightUnits';

import EveningWeightPage from './EveningWeightPage';
import MorningWeightPage from './MorningWeightPage';

type PersistedWeightEntryPageProps = {
  dateKey: string;
  fallbackRoute: Href;
  period: WeightEntryPeriod;
};

/** Loads and saves one period directly through the Repository for the route's date identifier. */
export default function PersistedWeightEntryPage({
  dateKey,
  fallbackRoute,
  period,
}: PersistedWeightEntryPageProps) {
  const dayQuery = useAppDayRecordsQuery(dateKey);
  const settingsQuery = useAppSettingsQuery();
  const { locale } = useAppTranslation(settingsQuery.data?.languagePreference);
  const handleSave = useCallback(
    async (record: WeightEntrySavePayload) => {
      await appDataRepository.saveWeightRecord({ dateKey, period, record });
    },
    [dateKey, period],
  );

  if (dayQuery.error || settingsQuery.error) {
    return (
      <AppDataErrorView
        languagePreference={settingsQuery.data?.languagePreference}
        onRetry={() => {
          dayQuery.reload();
          settingsQuery.reload();
        }}
        variant="screen"
      />
    );
  }

  if (!dayQuery.data || dayQuery.data.dateKey !== dateKey || !settingsQuery.data) {
    return (
      <AppDataLoadingView
        languagePreference={settingsQuery.data?.languagePreference}
        variant="screen"
      />
    );
  }

  const existingRecord =
    period === 'morning' ? dayQuery.data.morningRecord : dayQuery.data.eveningRecord;
  const pageProps = {
    languagePreference: settingsQuery.data.languagePreference,
    fallbackRoute,
    initialRecordedAt: existingRecord?.recordedAt,
    initialWeight: existingRecord?.weight,
    onSave: handleSave,
    weightUnit: getEffectiveWeightUnit(settingsQuery.data.weightUnit, locale),
  };

  return period === 'morning' ? (
    <MorningWeightPage {...pageProps} />
  ) : (
    <EveningWeightPage {...pageProps} />
  );
}
