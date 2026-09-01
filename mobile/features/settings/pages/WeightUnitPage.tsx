import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useWeightUnitPage } from '@/features/settings/hooks/useWeightUnitPage';
import { WeightUnitOptionCard } from '@/features/settings/ui/WeightUnitOptionCard';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { TranslationKey } from '@/shared/constants/translations';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppInlineError } from '@/shared/ui/AppInlineError';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import {
  getAvailableWeightUnits,
  getEffectiveWeightUnit,
  getWeightUnitSymbol,
} from '@/shared/utils/weightUnits';

import { styles } from './WeightUnitPage.styles';

const LABEL_KEYS: Record<AppWeightUnit, TranslationKey> = {
  jin: 'weightUnit.jin',
  kg: 'weightUnit.kilogram',
  lb: 'weightUnit.pound',
};

export default function WeightUnitPage() {
  const settingsQuery = useAppSettingsQuery();
  const { systemLanguageCode } = useAppTranslation();

  if (settingsQuery.error) {
    return <AppDataErrorView onRetry={settingsQuery.reload} variant="screen" />;
  }

  if (!settingsQuery.data) {
    return <AppDataLoadingView variant="screen" />;
  }

  const initialWeightUnit = getEffectiveWeightUnit(
    settingsQuery.data.weightUnit,
    systemLanguageCode,
  );

  return (
    <WeightUnitEditorPage
      initialWeightUnit={initialWeightUnit}
      key={`${systemLanguageCode ?? 'fallback'}-${initialWeightUnit}`}
      systemLanguageCode={systemLanguageCode}
    />
  );
}

type WeightUnitEditorPageProps = {
  initialWeightUnit: AppWeightUnit;
  systemLanguageCode: string | null;
};

function WeightUnitEditorPage({
  initialWeightUnit,
  systemLanguageCode,
}: WeightUnitEditorPageProps) {
  const { fonts, t } = useAppTranslation();
  const {
    handleBackPress,
    handleSavePress,
    isSaving,
    saveError,
    selectedWeightUnit,
    setSelectedWeightUnit,
  } = useWeightUnitPage(initialWeightUnit);
  const availableWeightUnits = getAvailableWeightUnits(systemLanguageCode);

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('weightUnit.back')}
        fonts={fonts}
        onBackPress={handleBackPress}
        testID="weight-unit.back"
        title={t('weightUnit.title')}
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
        <ScriptAwareText fonts={fonts} style={styles.description}>
          {t('weightUnit.description')}
        </ScriptAwareText>
        <View accessibilityRole="radiogroup" style={styles.cards}>
          {availableWeightUnits.map((weightUnit) => (
            <WeightUnitOptionCard
              fonts={fonts}
              key={weightUnit}
              label={t(LABEL_KEYS[weightUnit])}
              onPress={() => setSelectedWeightUnit(weightUnit)}
              selected={selectedWeightUnit === weightUnit}
              symbol={getWeightUnitSymbol(weightUnit)}
              testID={`weight-unit.option.${weightUnit}`}
            />
          ))}
        </View>
        <ScriptAwareText fonts={fonts} style={styles.note}>
          {t('weightUnit.unchangedNote')}
        </ScriptAwareText>
      </ScrollView>

      <View style={styles.footer}>
        {saveError ? (
          <AppInlineError
            fonts={fonts}
            message={t('common.saveFailed')}
            testID="weight-unit.save-error"
          />
        ) : null}
        <AppButton
          disabled={isSaving}
          fonts={fonts}
          label={t('weightUnit.save')}
          onPress={handleSavePress}
          testID="weight-unit.save"
        />
      </View>
    </SafeAreaView>
  );
}
