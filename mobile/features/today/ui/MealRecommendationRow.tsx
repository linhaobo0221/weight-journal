import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './MealRecommendationRow.styles';

export type MealRecommendationTone = 'breakfast' | 'dinner' | 'lunch';

type MealRecommendationRowProps = {
  fonts: LocalizedFontFamilies;
  label: string;
  menu: string;
  title: string;
  tone: MealRecommendationTone;
};

export function MealRecommendationRow({
  fonts,
  label,
  menu,
  title,
  tone,
}: MealRecommendationRowProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.badge, tone === 'lunch' ? styles.lunchBadge : styles.warmBadge]}>
        <ScriptAwareText
          fonts={fonts}
          style={[
            styles.badgeText,
            tone === 'breakfast'
              ? styles.breakfastText
              : tone === 'dinner'
                ? styles.dinnerText
                : styles.lunchText,
          ]}
          weight="medium"
        >
          {label}
        </ScriptAwareText>
      </View>

      <View style={styles.content}>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.title} weight="medium">
          {title}
        </ScriptAwareText>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.menu}>
          {menu}
        </ScriptAwareText>
      </View>
    </View>
  );
}
