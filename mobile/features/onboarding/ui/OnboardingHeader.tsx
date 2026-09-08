import { Pressable, View } from 'react-native';
import BackIcon from '@/assets/onboarding/icon-back.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './OnboardingHeader.styles';

type Props = {
  title: string;
  subtitle: string;
  language: AppLanguage;
  back?: { label: string; onPress: () => void; disabled?: boolean };
};

export function OnboardingHeader({ title, subtitle, language, back }: Props) {
  return (
    <View style={styles.header}>
      {back && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={back.label}
          accessibilityState={{ disabled: back.disabled }}
          disabled={back.disabled}
          onPress={back.onPress}
          style={styles.back}
          testID="onboarding-back"
        >
          <BackIcon width={24} height={24} accessible={false} />
        </Pressable>
      )}

      <View style={styles.copy}>
        <AppText accessibilityRole="header" language={language} weight="bold" style={styles.title}>
          {title}
        </AppText>

        <View style={styles.subtitleBox}>
          <AppText language={language} style={styles.subtitle}>
            {subtitle}
          </AppText>
        </View>
      </View>
    </View>
  );
}
