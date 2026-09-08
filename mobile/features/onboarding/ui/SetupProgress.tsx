import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSetupProgress } from '@/features/onboarding/hooks/useSetupProgress';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './SetupProgress.styles';

const steps = [1, 2, 3, 4, 5, 6, 7] as const;

/** Completed segments stay visible; only the current segment receives the M02 reveal. */
export function SetupProgress({
  language,
  label,
  value,
  currentStep,
}: {
  language: AppLanguage;
  label: string;
  value: string;
  currentStep: (typeof steps)[number];
}) {
  const currentStyle = useSetupProgress();

  return (
    <View
      style={styles.progress}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 1, max: 7, now: currentStep, text: value }}
    >
      <View style={styles.labels}>
        <View style={styles.labelSlot}>
          <AppText language={language} style={styles.label}>
            {label}
          </AppText>
        </View>

        <View style={styles.valueSlot}>
          <AppText language={language} style={[styles.label, styles.value]}>
            {value}
          </AppText>
        </View>
      </View>

      <View style={styles.bars}>
        {steps.map((step) => (
          <View key={step} style={styles.bar}>
            {step < currentStep && <View style={styles.current} />}
            {step === currentStep && <Animated.View style={[styles.current, currentStyle]} />}
          </View>
        ))}
      </View>
    </View>
  );
}
