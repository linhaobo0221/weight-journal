import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import HorizonBase from '@/assets/onboarding/horizon-base.svg';
import HorizonMoon from '@/assets/onboarding/horizon-moon.svg';
import HorizonSun from '@/assets/onboarding/horizon-sun.svg';
import { useHorizonReveal } from '@/features/onboarding/hooks/useHorizonReveal';
import { getHorizonPath } from '@/features/onboarding/model/horizonPath';
import { colors } from '@/shared/constants/designTokens';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './HorizonCard.styles';

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = { language: AppLanguage; copy: Translations['welcome'] };

/** Original Figma art layers, with labels outside the animated decoration. */
export function HorizonCard({ language, copy }: Props) {
  const { pathProps, sunStyle, moonStyle } = useHorizonReveal();
  return (
    <View style={styles.card} testID="welcome-horizon">
      <View
        style={styles.art}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <HorizonBase width="100%" height="100%" preserveAspectRatio="none" />
        <Animated.View style={[styles.art, sunStyle]}>
          <HorizonSun width="100%" height="100%" preserveAspectRatio="none" />
        </Animated.View>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 345 322"
          preserveAspectRatio="none"
          style={styles.art}
        >
          <AnimatedPath animatedProps={pathProps} d={getHorizonPath(0)} fill={colors.night} />
        </Svg>
        <Animated.View style={[styles.art, moonStyle]}>
          <HorizonMoon width="100%" height="100%" preserveAspectRatio="none" />
        </Animated.View>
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
