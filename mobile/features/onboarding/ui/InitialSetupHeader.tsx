import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { BrandMark } from '@/shared/ui/BrandMark';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './InitialSetupHeader.styles';

type InitialSetupHeaderProps = {
  brandName: string;
  description: string;
  fonts: LocalizedFontFamilies;
  headline: string;
};

export function InitialSetupHeader({
  brandName,
  description,
  fonts,
  headline,
}: InitialSetupHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <BrandMark />
        <ScriptAwareText fonts={fonts} style={styles.brandName} weight="bold">
          {brandName}
        </ScriptAwareText>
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
