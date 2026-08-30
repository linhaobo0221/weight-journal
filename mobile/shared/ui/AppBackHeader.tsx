import { Pressable, View } from 'react-native';

import ChevronLeftIcon from '@/assets/icons/chevron-left.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppBackHeader.styles';

type AppBackHeaderProps = {
  accessibilityLabel: string;
  fonts: LocalizedFontFamilies;
  onBackPress: () => void;
  testID?: string;
  title: string;
};

export function AppBackHeader({
  accessibilityLabel,
  fonts,
  onBackPress,
  testID,
  title,
}: AppBackHeaderProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        hitSlop={4}
        onPress={onBackPress}
        style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
        testID={testID}
      >
        <ChevronLeftIcon height={9} width={5} />
      </Pressable>
      <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.title} weight="medium">
        {title}
      </ScriptAwareText>
      <View style={styles.rightSpacer} />
    </View>
  );
}
