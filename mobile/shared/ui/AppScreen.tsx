import type { PropsWithChildren } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { styles } from './AppScreen.styles';

const SCREEN_EDGES = ['top', 'right', 'bottom', 'left'] as const;
const FOOTER_MANAGED_EDGES = ['top', 'right', 'left'] as const;

type AppScreenProps = PropsWithChildren<{
  bottomInset?: 'screen' | 'footer';
}>;

/** Full-screen surface. KeyboardStickyFooter owns the bottom inset on keyboard forms. */
export function AppScreen({ bottomInset = 'screen', children }: AppScreenProps) {
  return (
    <SafeAreaView
      edges={bottomInset === 'footer' ? FOOTER_MANAGED_EDGES : SCREEN_EDGES}
      style={styles.container}
    >
      {children}
    </SafeAreaView>
  );
}
