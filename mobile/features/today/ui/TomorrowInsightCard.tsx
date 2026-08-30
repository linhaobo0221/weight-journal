import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TomorrowInsightCard.styles';

type TomorrowInsightCardProps = {
  action: string;
  caption: string;
  fonts: LocalizedFontFamilies;
  title: string;
};

export function TomorrowInsightCard({ action, caption, fonts, title }: TomorrowInsightCardProps) {
  return (
    <View style={styles.container}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.iconTile}
      />
      <View style={styles.content}>
        <ScriptAwareText fonts={fonts} style={styles.caption}>
          {caption}
        </ScriptAwareText>
        <ScriptAwareText fonts={fonts} style={styles.title} weight="medium">
          {title}
        </ScriptAwareText>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.action}>
          {action}
        </ScriptAwareText>
      </View>
    </View>
  );
}
