import { ScrollView } from 'react-native';

import { useTodayPage } from '@/features/today/hooks/useTodayPage';
import { TodayHeader } from '@/features/today/ui/TodayHeader';
import { TodayLogOverview } from '@/features/today/ui/TodayLogOverview';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppTabScene } from '@/shared/ui/AppTabScene';

import { styles } from './TodayPage.styles';

export default function TodayPage() {
  const { fonts, locale, t } = useAppTranslation();
  const { dateLabel, greetingKey, handleWeightPress } = useTodayPage(locale);

  return (
    <AppTabScene>
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <TodayHeader date={dateLabel} fonts={fonts} greeting={t(greetingKey)} />
        <TodayLogOverview
          enterWeightLabel={t('today.enterWeight')}
          eveningRecommendation={t('today.eveningRecommendation')}
          eveningWeightLabel={t('today.eveningWeight')}
          fonts={fonts}
          goalProgressLabel={t('today.goalProgressLabel')}
          goalProgressValue={t('today.goalProgressValue')}
          goalRemainingLabel={t('today.goalRemainingLabel')}
          goalRemainingValue={t('today.goalRemainingValue')}
          morningRecommendation={t('today.morningRecommendation')}
          morningWeightLabel={t('today.morningWeight')}
          onWeightPress={handleWeightPress}
          weightPlaceholder={t('today.weightPlaceholder')}
        />
      </ScrollView>
    </AppTabScene>
  );
}
