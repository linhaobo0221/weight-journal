import { View } from 'react-native';

import { type WeightPeriod, WeightPeriodIcon } from '@/features/today/ui/WeightPeriodIcon';

import { styles } from './WeightPeriodBadge.styles';

type WeightPeriodBadgeProps = {
  period: WeightPeriod;
};

/** Renders the canonical 32 × 32 semantic badge shared by A02 and A04. */
export function WeightPeriodBadge({ period }: WeightPeriodBadgeProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.badge, period === 'morning' ? styles.morning : styles.evening]}
    >
      <WeightPeriodIcon period={period} />
    </View>
  );
}
