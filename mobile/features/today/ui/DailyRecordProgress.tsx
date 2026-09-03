import { Text, View } from 'react-native';

import { dataFontFamilies, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './DailyRecordProgress.styles';

const TOTAL_DAILY_RECORDS = 2;
export type DailyRecordCount = 0 | 1 | 2;

type DailyRecordProgressProps = {
  completedCount: DailyRecordCount;
  fonts: LocalizedFontFamilies;
  label: string;
  testID?: string;
  variant?: 'compact' | 'headline';
};

/** Displays the shared A02/A04/A06 two-record daily completion state. */
export function DailyRecordProgress({
  completedCount,
  fonts,
  label,
  testID,
  variant = 'compact',
}: DailyRecordProgressProps) {
  const isHeadline = variant === 'headline';
  const countLabel = `${completedCount} / ${TOTAL_DAILY_RECORDS}`;
  const progressWidth =
    completedCount === 1 ? ('50%' as const) : completedCount === 2 ? ('100%' as const) : null;

  return (
    <View
      accessibilityLabel={`${label}, ${countLabel}`}
      accessibilityRole="progressbar"
      accessibilityValue={{ max: TOTAL_DAILY_RECORDS, min: 0, now: completedCount }}
      accessible
      style={[styles.container, isHeadline && styles.headlineContainer]}
      testID={testID}
    >
      <View style={[styles.header, isHeadline && styles.headlineHeader]}>
        <ScriptAwareText
          fonts={fonts}
          style={[styles.label, isHeadline && styles.headlineLabel]}
          weight={isHeadline ? 'bold' : 'medium'}
        >
          {label}
        </ScriptAwareText>
        <Text style={[styles.value, { fontFamily: dataFontFamilies.medium }]}>{countLabel}</Text>
      </View>
      <View style={styles.track}>
        {progressWidth ? <View style={[styles.fill, { width: progressWidth }]} /> : null}
      </View>
    </View>
  );
}
