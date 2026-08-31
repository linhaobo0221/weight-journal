import type { PropsWithChildren } from 'react';
import {
  KeyboardStickyView,
  type KeyboardStickyViewProps,
  useReanimatedKeyboardAnimation,
} from 'react-native-keyboard-controller';
import Reanimated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { KEYBOARD_STICKY_FOOTER_OFFSET } from '@/shared/utils/keyboard';

import { styles } from './KeyboardStickyFooter.styles';

export type KeyboardStickyFooterProps = PropsWithChildren<KeyboardStickyViewProps>;

export default function KeyboardStickyFooter({
  children,
  offset = KEYBOARD_STICKY_FOOTER_OFFSET,
  style,
  ...props
}: KeyboardStickyFooterProps) {
  const { bottom: bottomInset } = useSafeAreaInsets();
  const { progress } = useReanimatedKeyboardAnimation();
  const safeAreaStyle = useAnimatedStyle(
    () => ({
      paddingBottom: interpolate(progress.value, [0, 1], [bottomInset, 0], Extrapolation.CLAMP),
    }),
    [bottomInset],
  );

  return (
    <KeyboardStickyView offset={offset} style={[styles.container, style]} {...props}>
      <Reanimated.View style={safeAreaStyle}>{children}</Reanimated.View>
    </KeyboardStickyView>
  );
}
