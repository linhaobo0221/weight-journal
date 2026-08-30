import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TrendStatsRow.styles';

export type TrendStat = {
  emphasized: boolean;
  label: string;
  value: string;
};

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
          <ScriptAwareText
            fonts={fonts}
            style={[styles.value, stat.emphasized && styles.valueEmphasized]}
            weight="medium"
          >
            {stat.value}
          </ScriptAwareText>
        </View>
      ))}
    </View>
  );
}
