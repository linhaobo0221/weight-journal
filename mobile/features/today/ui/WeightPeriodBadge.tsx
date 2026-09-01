import { View } from 'react-native';

import { WeightPeriodIcon } from '@/features/today/ui/WeightPeriodIcon';
import type { AppWeightPeriod } from '@/infra/app-data/appDataTypes';

import { styles } from './WeightPeriodBadge.styles';

type WeightPeriodBadgeProps = {
  period: AppWeightPeriod;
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
