import { Text, type TextProps } from 'react-native';

import { colors, dataFontFamilies } from '@/shared/constants/theme';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';

type UnavailableNumericValueProps = Omit<TextProps, 'children'>;

export const unavailableNumericValueTextStyle = {
  color: colors.textSecondary,
  fontFamily: dataFontFamilies.regular,
  fontSize: 13,
  letterSpacing: 0,
  lineHeight: 18,
} as const;

/**
 * The one visual treatment for a numeric value that is intentionally unavailable.
 *
 * Keep these metrics fixed instead of inheriting a surrounding numeric field. This
 * makes the dash identical in every language and surface while still letting each
 * surface supply its semantic color and layout.
 */
export function UnavailableNumericValue({ style, ...textProps }: UnavailableNumericValueProps) {
  return (
    <Text {...textProps} style={[style, unavailableNumericValueTextStyle]}>
      {UNAVAILABLE_NUMERIC_VALUE}
    </Text>
  );
}
