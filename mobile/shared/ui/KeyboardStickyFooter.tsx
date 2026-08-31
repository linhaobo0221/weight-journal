import type { PropsWithChildren } from 'react';
import { KeyboardStickyView, type KeyboardStickyViewProps } from 'react-native-keyboard-controller';

import { KEYBOARD_STICKY_FOOTER_OFFSET } from '@/shared/utils/keyboard';

import { styles } from './KeyboardStickyFooter.styles';

export type KeyboardStickyFooterProps = PropsWithChildren<KeyboardStickyViewProps>;

export default function KeyboardStickyFooter({
  children,
  offset = KEYBOARD_STICKY_FOOTER_OFFSET,
  style,
  ...props
}: KeyboardStickyFooterProps) {
  return (
    <KeyboardStickyView offset={offset} style={[styles.container, style]} {...props}>
      {children}
    </KeyboardStickyView>
  );
}
