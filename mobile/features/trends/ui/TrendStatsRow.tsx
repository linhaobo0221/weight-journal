import { View } from 'react-native';

import type { TrendStat } from '@/features/trends/types';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { UnavailableNumericValue } from '@/shared/ui/UnavailableNumericValue';

import { styles } from './TrendStatsRow.styles';

type TrendStatsRowProps = {
  fonts: LocalizedFontFamilies;
  stats: readonly TrendStat[];
};

export function TrendStatsRow({ fonts, stats }: TrendStatsRowProps) {
  return (
    <View style={styles.container} testID="trends.stats">
      {stats.map((stat) => (
        <View
          accessible
          accessibilityLabel={`${stat.label}, ${stat.value}`}
          key={stat.label}
          style={styles.card}
        >
          <ScriptAwareText fonts={fonts} style={styles.label} weight="medium">
            {stat.label}
          </ScriptAwareText>
          {stat.value === UNAVAILABLE_NUMERIC_VALUE ? (
            <UnavailableNumericValue style={styles.value} />
          ) : (
            <ScriptAwareText
              fonts={fonts}
              style={[styles.value, stat.emphasized && styles.valueEmphasized]}
              weight="medium"
            >
              {stat.value}
            </ScriptAwareText>
          )}
        </View>
      ))}
    </View>
  );
}
