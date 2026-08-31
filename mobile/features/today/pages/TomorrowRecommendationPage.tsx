import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTomorrowRecommendationPage } from '@/features/today/hooks/useTomorrowRecommendationPage';
import {
  MealRecommendationRow,
  type MealRecommendationTone,
} from '@/features/today/ui/MealRecommendationRow';
import type { TranslationKey } from '@/shared/constants/translations';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { formatEmbeddedKilogramText, getEffectiveWeightUnit } from '@/shared/utils/weightUnits';

import { styles } from './TomorrowRecommendationPage.styles';

type MealCopy = {
  label: TranslationKey;
  menu: TranslationKey;
  title: TranslationKey;
  tone: MealRecommendationTone;
};

const MEALS: MealCopy[] = [
  {
    label: 'tomorrowRecommendation.breakfastLabel',
    menu: 'tomorrowRecommendation.breakfastMenu',
    title: 'tomorrowRecommendation.breakfastTitle',
    tone: 'breakfast',
  },
  {
    label: 'tomorrowRecommendation.lunchLabel',
    menu: 'tomorrowRecommendation.lunchMenu',
    title: 'tomorrowRecommendation.lunchTitle',
    tone: 'lunch',
  },
  {
    label: 'tomorrowRecommendation.dinnerLabel',
    menu: 'tomorrowRecommendation.dinnerMenu',
    title: 'tomorrowRecommendation.dinnerTitle',
    tone: 'dinner',
  },
];

export default function TomorrowRecommendationPage() {
  const { fonts, systemLanguageCode, t } = useAppTranslation();
  const { handleBackPress } = useTomorrowRecommendationPage();
  const settingsQuery = useAppSettingsQuery();

  if (settingsQuery.error) {
    throw settingsQuery.error;
  }

  if (!settingsQuery.data) {
    return <AppDataLoadingView variant="screen" />;
  }

  const weightUnit = getEffectiveWeightUnit(settingsQuery.data.weightUnit, systemLanguageCode);

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('tomorrowRecommendation.back')}
        fonts={fonts}
        onBackPress={handleBackPress}
        testID="tomorrow-recommendation.back"
        title={t('tomorrowRecommendation.title')}
      />

      <ScrollView
        alwaysBounceVertical={false}
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        directionalLockEnabled
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <View style={styles.summaryCard}>
          <ScriptAwareText fonts={fonts} style={styles.summaryMeta}>
            {formatEmbeddedKilogramText(t('tomorrowRecommendation.summaryMeta'), weightUnit)}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.summaryTitle} weight="bold">
            {t('tomorrowRecommendation.summaryTitle')}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.summaryDescription}>
            {t('tomorrowRecommendation.summaryDescription')}
          </ScriptAwareText>
        </View>

        <View style={styles.mealsSection}>
          <ScriptAwareText fonts={fonts} style={styles.sectionTitle} weight="medium">
            {t('tomorrowRecommendation.mealSectionTitle')}
          </ScriptAwareText>
          <View style={styles.mealList}>
            {MEALS.map((meal) => (
              <MealRecommendationRow
                fonts={fonts}
                key={meal.tone}
                label={t(meal.label)}
                menu={t(meal.menu)}
                title={t(meal.title)}
                tone={meal.tone}
              />
            ))}
          </View>
        </View>

        <View style={styles.hydrationCard}>
          <ScriptAwareText fonts={fonts} style={styles.hydrationTitle} weight="medium">
            {t('tomorrowRecommendation.hydrationTitle')}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.hydrationDescription}>
            {t('tomorrowRecommendation.hydrationDescription')}
          </ScriptAwareText>
        </View>

        <ScriptAwareText fonts={fonts} style={styles.disclaimer}>
          {t('tomorrowRecommendation.disclaimer')}
        </ScriptAwareText>
      </ScrollView>
    </SafeAreaView>
  );
}
