import { View } from 'react-native';
import HorizonBase from '@/assets/onboarding/horizon-base.svg';
import HorizonMoon from '@/assets/onboarding/horizon-moon.svg';
import HorizonNight from '@/assets/onboarding/horizon-night.svg';
import HorizonSun from '@/assets/onboarding/horizon-sun.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './HorizonCard.styles';

type Props = { language: AppLanguage; copy: Translations['welcome'] };

/** Original Figma art and labels, fully visible from the first frame. */
export function HorizonCard({ language, copy }: Props) {
  return (
    <View style={styles.card} testID="welcome-horizon">
      <View
        style={styles.art}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <HorizonBase width="100%" height="100%" preserveAspectRatio="none" />

        <View style={styles.art}>
          <HorizonSun width="100%" height="100%" preserveAspectRatio="none" />
        </View>

        <View style={styles.art}>
          <HorizonNight width="100%" height="100%" preserveAspectRatio="none" />
        </View>

        <View style={styles.art}>
          <HorizonMoon width="100%" height="100%" preserveAspectRatio="none" />
        </View>
      </View>

      <View style={styles.morning}>
        <AppText language={language} weight="medium" style={styles.morningLabel}>
          {copy.morning}
        </AppText>

        <AppText language={language} style={styles.morningTime}>
          {copy.morningTime}
        </AppText>
      </View>

      <View style={styles.evening}>
        <AppText language={language} weight="medium" style={styles.eveningLabel}>
          {copy.evening}
        </AppText>

        <AppText language={language} style={styles.eveningTime}>
          {copy.eveningTime}
        </AppText>
      </View>
    </View>
  );
}
