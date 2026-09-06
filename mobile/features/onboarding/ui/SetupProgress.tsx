import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSetupProgress } from '@/features/onboarding/hooks/useSetupProgress';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './SetupProgress.styles';

const steps = [1, 2, 3, 4, 5, 6, 7] as const;

/** Language is the first real onboarding step; only its segment receives the 160 ms reveal. */
export function SetupProgress({
  language,
  label,
  value,
}: {
  language: AppLanguage;
  label: string;
  value: string;
}) {
  const currentStyle = useSetupProgress();
  return (
    <View
      style={styles.progress}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 1, max: 7, now: 1, text: value }}
    >
      <View style={styles.labels}>
        <AppText language={language} style={styles.label}>
          {label}
        </AppText>
        <AppText language={language} style={styles.label}>
          {value}
        </AppText>
      </View>
      <View style={styles.bars}>
        {steps.map((step) => (
          <View key={step} style={styles.bar}>
            {step === 1 && <Animated.View style={[styles.current, currentStyle]} />}
          </View>
        ))}
      </View>
    </View>
  );
}
