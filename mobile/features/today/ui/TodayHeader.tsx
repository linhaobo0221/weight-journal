import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TodayHeader.styles';

type TodayHeaderProps = {
  date: string;
  fonts: LocalizedFontFamilies;
  greeting: string;
};

export function TodayHeader({ date, fonts, greeting }: TodayHeaderProps) {
  return (
    <View style={styles.container}>
      <ScriptAwareText fonts={fonts} style={styles.date}>
        {date}
      </ScriptAwareText>
      <ScriptAwareText fonts={fonts} style={styles.greeting} weight="bold">
        {greeting}
      </ScriptAwareText>
    </View>
  );
}
