import type { FunctionComponent } from 'react';
import type { SvgProps } from 'react-native-svg';

import EveningPeriodIcon from '@/assets/icons/period-evening.svg';
import MorningPeriodIcon from '@/assets/icons/period-morning.svg';
import type { AppWeightPeriod } from '@/infra/app-data/appDataTypes';

type WeightPeriodIconProps = {
  period: AppWeightPeriod;
  size?: number;
};

const periodIcons: Record<AppWeightPeriod, FunctionComponent<SvgProps>> = {
  evening: EveningPeriodIcon,
  morning: MorningPeriodIcon,
};

export function WeightPeriodIcon({ period, size = 20 }: WeightPeriodIconProps) {
  const Icon = periodIcons[period];

  return <Icon aria-hidden height={size} width={size} />;
}
