import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { OnboardingScreen } from '@/features/onboarding/ui/OnboardingScreen';
import { SetupHeader } from '@/features/onboarding/ui/SetupHeader';
import { SetupOption } from '@/features/onboarding/ui/SetupOption';
import { UnitPreview } from '@/features/onboarding/ui/UnitPreview';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './UnitPage.styles';

/** The unit choice changes an uncommitted preference and its display preview. */
export default function UnitPage() {
  const router = useRouter();

  const { language, copy, draftWeightUnit, availableWeightUnits, setDraftWeightUnit } =
    useOnboardingDraft();

  return (
    <OnboardingScreen
      footer={
        <PrimaryButton
          label={copy.unit.continue}
          language={language}
          onPress={() => router.navigate(onboardingRoutes.height)}
          testID="unit-continue"
        />
      }
    >
      <SetupHeader
        copy={copy.unit}
        step={2}
        language={language}
        back={{
          label: copy.common.back,

          onPress: () => {
            if (router.canGoBack()) router.back();
            else router.replace(onboardingRoutes.language);
          },
        }}
      />

      <View style={styles.preview}>
        <UnitPreview
          language={language}
          label={copy.unit.preview}
          unit={draftWeightUnit}
          symbol={copy.unit.symbols[draftWeightUnit]}
        />
      </View>

      <View
        style={styles.options}
        accessibilityRole="radiogroup"
        accessibilityLabel={copy.unit.title}
      >
        {availableWeightUnits.map((unit) => (
          <SetupOption
            key={unit}
            label={copy.unit.options[unit]}
            language={language}
            textLanguage={language}
            selected={unit === draftWeightUnit}
            onPress={() => setDraftWeightUnit(unit)}
            testID={`unit-option-${unit}`}
          />
        ))}
      </View>

      {availableWeightUnits.includes('jin') && (
        <View style={styles.conversion}>
          <AppText language={language} style={styles.note}>
            {copy.unit.conversion}
          </AppText>
        </View>
      )}

      <View style={styles.noteBox}>
        <AppText language={language} style={styles.note}>
          {copy.unit.note}
        </AppText>
      </View>
    </OnboardingScreen>
  );
}
