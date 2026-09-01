import { Pressable, View } from 'react-native';

import { TREND_PERIODS, type TrendPeriod } from '@/features/trends/types';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TrendPeriodControl.styles';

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
  const options = [
    { label: weekLabel, value: TREND_PERIODS.WEEK },
    { label: monthLabel, value: TREND_PERIODS.MONTH },
  ] as const;

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            accessibilityLabel={option.label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={{ bottom: 4, top: 4 }}
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              selected && styles.optionSelected,
              pressed && styles.optionPressed,
            ]}
            testID={`trends.period.${option.value}`}
          >
            <ScriptAwareText
              fonts={fonts}
              style={[styles.label, selected ? styles.labelSelected : styles.labelDefault]}
              weight={selected ? 'medium' : 'regular'}
            >
              {option.label}
            </ScriptAwareText>
          </Pressable>
        );
      })}
    </View>
  );
}
