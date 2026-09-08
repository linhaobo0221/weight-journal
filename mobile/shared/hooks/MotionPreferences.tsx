import { createContext, type PropsWithChildren, use, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

const MotionContext = createContext({ reduceMotion: true, appActive: true });

type MotionSubscription = { active: boolean; revision: number };

/** 请求代次属于当前订阅；迟到的系统偏好查询不能覆盖更新的系统事件或已卸载订阅。 */
function refreshReducedMotion(session: MotionSubscription, onChange: (value: boolean) => void) {
  const revision = ++session.revision;

  void AccessibilityInfo.isReduceMotionEnabled()
    .then((value) => {
      if (session.active && revision === session.revision) {
        onChange(value);
      }
    })
    .catch(() => {
      if (session.active && revision === session.revision) {
        onChange(true);
      }
    });
}

/** 系统无障碍偏好和前后台变化通过同一订阅入口持续更新。 */
export function MotionPreferencesProvider({ children }: PropsWithChildren) {
  const initialReducedMotion = useReducedMotion();

  const [reduceMotion, setReduceMotion] = useState(initialReducedMotion);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const session: MotionSubscription = { active: true, revision: 0 };

    const accessibility = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      session.revision += 1;
      setReduceMotion(value);
    });

    const appState = AppState.addEventListener('change', (value) => {
      setAppActive(value === 'active');

      if (value === 'active') {
        refreshReducedMotion(session, setReduceMotion);
      }
    });

    refreshReducedMotion(session, setReduceMotion);

    return () => {
      session.active = false;
      accessibility.remove();
      appState.remove();
    };
  }, []);

  return <MotionContext value={{ reduceMotion, appActive }}>{children}</MotionContext>;
}

export function useMotionPreferences() {
  return use(MotionContext);
}
