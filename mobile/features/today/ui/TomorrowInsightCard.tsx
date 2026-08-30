import { Pressable, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TomorrowInsightCard.styles';

type TomorrowInsightCardProps = {
  action: string;
  caption: string;
  fonts: LocalizedFontFamilies;
  onPress: () => void;
  title: string;
};

export function TomorrowInsightCard({
  action,
  caption,
  fonts,
  onPress,
  title,
}: TomorrowInsightCardProps) {
  return (
    <Pressable
      accessibilityLabel={`${caption}: ${title}. ${action}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.containerPressed]}
      testID="today.tomorrow-recommendation.open"
    >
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
    </Pressable>
  );
}
