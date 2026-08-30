import { Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { BrandMark } from '@/shared/ui/BrandMark';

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
        <Text style={[styles.brandName, { fontFamily: fonts.bold }]}>{brandName}</Text>
      </View>

      <View style={styles.hero}>
        <Text accessibilityRole="header" style={[styles.headline, { fontFamily: fonts.bold }]}>
          {headline}
        </Text>
        <Text style={[styles.description, { fontFamily: fonts.regular }]}>{description}</Text>
      </View>
    </View>
  );
}
