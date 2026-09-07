import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import horizon from '@/assets/today/horizon-keyframes.json';
import HorizonMoon from '@/assets/today/horizon-moon.svg';
import HorizonSun from '@/assets/today/horizon-sun.svg';
import { useTodayHorizonMotion } from '@/features/today/hooks/useTodayHorizonMotion';
import { colors } from '@/shared/constants/designTokens';
import { styles } from './TodayHorizon.styles';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Exact Figma decoration assets; only the exported night boundary changes shape. */
export function TodayHorizon() {
  const { nightProps, sunStyle, moonStyle } = useTodayHorizonMotion();
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.art}
    >
      <Animated.View style={[styles.art, sunStyle]}>
        <HorizonSun width="100%" height="100%" preserveAspectRatio="none" />
      </Animated.View>
      <Svg
        width="100%"
        height="100%"
        viewBox={horizon.viewBox}
        preserveAspectRatio="none"
        style={styles.art}
      >
        <AnimatedPath d={horizon.restPath} animatedProps={nightProps} fill={colors.night} />
      </Svg>
      <Animated.View style={[styles.art, moonStyle]}>
        <HorizonMoon width="100%" height="100%" preserveAspectRatio="none" />
      </Animated.View>
    </View>
  );
}
