import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TrendInsightCard.styles';

type TrendInsightCardProps = {
  body: string;
  fonts: LocalizedFontFamilies;
  title: string;
};

export function TrendInsightCard({ body, fonts, title }: TrendInsightCardProps) {
  return (
    <View style={styles.card}>
      <ScriptAwareText fonts={fonts} style={styles.title} weight="medium">
        {title}
      </ScriptAwareText>
      <ScriptAwareText fonts={fonts} style={styles.body}>
        {body}
      </ScriptAwareText>
    </View>
  );
}
