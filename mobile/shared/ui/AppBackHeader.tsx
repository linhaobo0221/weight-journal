import { Pressable, View } from 'react-native';

import ChevronLeftIcon from '@/assets/icons/chevron-left.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppBackHeader.styles';

type AppBackHeaderProps = {
  accessibilityLabel: string;
  disabled?: boolean;
  fonts: LocalizedFontFamilies;
  onBackPress: () => void;
  testID?: string;
  title: string;
  variant?: 'centered' | 'leading';
};

export function AppBackHeader({
  accessibilityLabel,
  disabled = false,
  fonts,
  onBackPress,
  testID,
  title,
  variant = 'centered',
}: AppBackHeaderProps) {
  const isLeading = variant === 'leading';

  return (
    <View style={[styles.container, isLeading && styles.containerLeading]}>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        hitSlop={4}
        onPress={onBackPress}
        style={({ pressed }) => [
          styles.backButton,
          isLeading && styles.backButtonLeading,
          disabled && styles.backButtonDisabled,
          pressed && !disabled && styles.backButtonPressed,
        ]}
        testID={testID}
      >
        <ChevronLeftIcon height={9} width={5} />
      </Pressable>
      <ScriptAwareText
        fonts={fonts}
        numberOfLines={1}
        style={[styles.title, isLeading && styles.titleLeading]}
        weight={isLeading ? 'bold' : 'medium'}
      >
        {title}
      </ScriptAwareText>
      {isLeading ? null : <View style={styles.rightSpacer} />}
    </View>
  );
}
