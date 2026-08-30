import { Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';

import { styles } from './TodayHeader.styles';

type TodayHeaderProps = {
  date: string;
  fonts: LocalizedFontFamilies;
  greeting: string;
};

export function TodayHeader({ date, fonts, greeting }: TodayHeaderProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.date, { fontFamily: fonts.regular }]}>{date}</Text>
      <Text style={[styles.greeting, { fontFamily: fonts.bold }]}>{greeting}</Text>
    </View>
  );
}
