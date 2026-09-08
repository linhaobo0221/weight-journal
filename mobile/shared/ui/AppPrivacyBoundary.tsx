import { BlurTargetView, BlurView } from 'expo-blur';
import { type PropsWithChildren, useRef } from 'react';
import { Platform, View } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { privacyBlurIntensity, styles } from './AppPrivacyBoundary.styles';

type Props = PropsWithChildren<{
  readonly enabled?: boolean;
  readonly scope: 'window' | 'surface';
  readonly testID: string;
}>;

/** 保留原页面；iOS 由窗口顶层统一遮挡，Android 的独立窗口各自复用同一覆盖层。 */
export function AppPrivacyBoundary({ children, enabled = true, scope, testID }: Props) {
  const { appActive } = useMotionPreferences();

  const blurTarget = useRef<View>(null);

  const windowOverlay = Platform.OS === 'ios' && scope === 'window';
  const contentHidden = enabled && !appActive;
  const covered = contentHidden && (Platform.OS !== 'ios' || windowOverlay);

  // BlurView 在目标内容之后挂载，确保 Android 取得当前窗口内已存在的原生目标。
  const overlay = covered ? (
    <BlurView
      blurTarget={blurTarget}
      blurMethod="dimezisBlurView"
      intensity={privacyBlurIntensity}
      tint="light"
      style={styles.overlay}
      pointerEvents="auto"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={testID}
    >
      <View pointerEvents="none" style={styles.glass} />
    </BlurView>
  ) : null;

  return (
    <View style={styles.container}>
      <BlurTargetView
        ref={blurTarget}
        style={styles.content}
        collapsable={false}
        pointerEvents={contentHidden ? 'none' : 'auto'}
        accessibilityElementsHidden={contentHidden}
        importantForAccessibility={contentHidden ? 'no-hide-descendants' : 'auto'}
      >
        {children}
      </BlurTargetView>

      {covered && windowOverlay ? <FullWindowOverlay>{overlay}</FullWindowOverlay> : overlay}
    </View>
  );
}
