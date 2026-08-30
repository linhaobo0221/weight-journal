import type { FunctionComponent } from 'react';
import type { SvgProps } from 'react-native-svg';

import EveningPeriodIcon from '@/assets/icons/period-evening.svg';
import MorningPeriodIcon from '@/assets/icons/period-morning.svg';

export type WeightPeriod = 'evening' | 'morning';

type WeightPeriodIconProps = {
  period: WeightPeriod;
  size?: number;
};

const periodIcons: Record<WeightPeriod, FunctionComponent<SvgProps>> = {
  evening: EveningPeriodIcon,
  morning: MorningPeriodIcon,
};

export function WeightPeriodIcon({ period, size = 20 }: WeightPeriodIconProps) {
  const Icon = periodIcons[period];

  return (
    <Icon
      accessibilityElementsHidden
      height={size}
      importantForAccessibility="no-hide-descendants"
      width={size}
    />
  );
}
