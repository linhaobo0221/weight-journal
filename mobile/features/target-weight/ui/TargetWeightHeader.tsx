import { Pressable, Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';

import { styles } from './TargetWeightHeader.styles';

type TargetWeightHeaderProps = {
  accessibilityLabel: string;
  fonts: LocalizedFontFamilies;
  onBackPress: () => void;
  title: string;
};

export function TargetWeightHeader({
  accessibilityLabel,
  fonts,
  onBackPress,
  title,
}: TargetWeightHeaderProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        onPress={onBackPress}
        style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
        testID="target-weight.back"
      >
        <Text style={styles.backGlyph}>‹</Text>
      </Pressable>
      <Text numberOfLines={1} style={[styles.title, { fontFamily: fonts.medium }]}>
        {title}
      </Text>
      <View style={styles.rightSpacer} />
    </View>
  );
}
