import { Pressable, Text, View } from 'react-native';
import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { BrandMark } from '@/shared/ui/BrandMark';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './InitialSetupHeader.styles';

type InitialSetupHeaderProps = {
  languageLabel: string;
  onLanguagePress: () => void;
  brandName: string;
  description: string;
  fonts: LocalizedFontFamilies;
  headline: string;
};

export function InitialSetupHeader({
  languageLabel,
  onLanguagePress,
  brandName,
  description,
  fonts,
  headline,
}: InitialSetupHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <View style={styles.brandGroup}>
          <BrandMark />
          <ScriptAwareText fonts={fonts} style={styles.brandName} weight="bold">
            {brandName}
          </ScriptAwareText>
        </View>
        <Pressable
          accessibilityLabel={languageLabel}
          accessibilityRole="button"
          onPress={onLanguagePress}
          style={({ pressed }) => [styles.languageAction, pressed && styles.languagePressed]}
          testID="initial-setup.language.open"
        >
          <Text style={styles.languageLabel}>{languageLabel}</Text>
          <ChevronRightBrandIcon aria-hidden height={9} width={5} />
        </Pressable>
      </View>

      <View style={styles.hero}>
        <ScriptAwareText
          accessibilityRole="header"
          fonts={fonts}
          style={styles.headline}
          weight="bold"
        >
          {headline}
        </ScriptAwareText>
        <ScriptAwareText fonts={fonts} style={styles.description}>
          {description}
        </ScriptAwareText>
      </View>
    </View>
  );
}
