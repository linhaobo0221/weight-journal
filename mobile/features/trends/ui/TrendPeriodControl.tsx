import { TREND_PERIODS, type TrendPeriod } from '@/features/trends/types';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppSegmentedControl } from '@/shared/ui/AppSegmentedControl';

type TrendPeriodControlProps = {
  fonts: LocalizedFontFamilies;
  monthLabel: string;
  onChange: (period: TrendPeriod) => void;
  value: TrendPeriod;
  weekLabel: string;
};

export function TrendPeriodControl({
  fonts,
  monthLabel,
  onChange,
  value,
  weekLabel,
}: TrendPeriodControlProps) {
  return (
    <AppSegmentedControl
      fonts={fonts}
      onChange={onChange}
      options={[
        { label: weekLabel, value: TREND_PERIODS.WEEK, testID: 'trends.period.week' },
        { label: monthLabel, value: TREND_PERIODS.MONTH, testID: 'trends.period.month' },
      ]}
      value={value}
      variant="emphasized"
    />
  );
}
