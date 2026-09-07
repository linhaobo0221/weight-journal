import { View } from 'react-native';
import HorizonMoon from '@/assets/today/horizon-moon.svg';
import HorizonNight from '@/assets/today/horizon-night.svg';
import HorizonSun from '@/assets/today/horizon-sun.svg';
import { styles } from './TodayHorizon.styles';

/** Figma 108:3124, always static: original boundary and complete sun/moon decorations. */
export function TodayHorizon() {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.art}
    >
      <HorizonSun width="100%" height="100%" preserveAspectRatio="none" style={styles.art} />
      <HorizonNight width="100%" height="100%" preserveAspectRatio="none" style={styles.art} />
      <HorizonMoon width="100%" height="100%" preserveAspectRatio="none" style={styles.art} />
    </View>
  );
}
