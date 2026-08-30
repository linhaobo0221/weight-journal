import type { PropsWithChildren } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { styles } from './AppTabScene.styles';

const TAB_SCENE_SAFE_AREA_EDGES = ['top', 'right', 'left'] as const;

export function AppTabScene({ children }: PropsWithChildren) {
  return (
    <SafeAreaView edges={TAB_SCENE_SAFE_AREA_EDGES} style={styles.safeArea}>
      {children}
    </SafeAreaView>
  );
}
