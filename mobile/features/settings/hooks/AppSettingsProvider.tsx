import {
  createContext,
  type PropsWithChildren,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { readSettings } from '@/features/settings/api/settingsStorage';
import type { UserSettings } from '@/features/settings/model/userSettings';
import { refreshNotifications } from '@/features/settings/use-cases/refreshNotifications';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

type SettingsContextValue = {
  settings: UserSettings | null;
  reloadSettings: () => Promise<void>;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

/** 这里只持有数据库读回快照；可编辑引导草稿由独立 Provider 管理。 */
export function AppSettingsProvider({
  children,
  initialSettings,
}: PropsWithChildren<{ initialSettings: UserSettings | null }>) {
  const [settings, setSettings] = useState(initialSettings);

  const { appActive } = useMotionPreferences();

  const revision = useRef(0);

  const completed = settings !== null;

  const reloadSettings = useCallback(async () => {
    const current = ++revision.current;
    const saved = await readSettings();

    if (current === revision.current) {
      setSettings(saved);
    }
  }, []);

  useEffect(() => {
    if (!completed || !appActive) {
      return;
    }

    let disposed = false;

    void refreshNotifications()
      .then(async () => {
        if (!disposed) {
          // 页面可能同时读取设置；协调完成后重新回读，既不丢失权限更新也不发布旧偏好。
          await reloadSettings();
        }
      })
      .catch(() => undefined);

    return () => {
      disposed = true;
    };
  }, [completed, appActive, reloadSettings]);

  return <SettingsContext value={{ settings, reloadSettings }}>{children}</SettingsContext>;
}

export function useAppSettings(): SettingsContextValue {
  const context = use(SettingsContext);

  if (!context) {
    throw new Error('AppSettingsProvider is required');
  }

  return context;
}
