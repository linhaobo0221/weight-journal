import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { OnboardingHeader } from '@/features/onboarding/ui/OnboardingHeader';
import { SetupProgress } from '@/features/onboarding/ui/SetupProgress';
import type { AppLanguage } from '@/shared/i18n/language';
import { styles } from './SetupHeader.styles';

type Props = {
  language: AppLanguage;
  copy: { title: string; subtitle: string; progress: string; progressValue: string };
  step: NonNullable<ComponentProps<typeof SetupProgress>['currentStep']>;
  back?: ComponentProps<typeof OnboardingHeader>['back'];
};

export function SetupHeader({ language, copy, step, back }: Props) {
  return (
    <>
      <OnboardingHeader
        language={language}
        title={copy.title}
        subtitle={copy.subtitle}
        back={back}
      />

      <View style={styles.progress}>
        <SetupProgress
          language={language}
          label={copy.progress}
          value={copy.progressValue}
          currentStep={step}
        />
      </View>
    </>
  );
}
