import { useEffect } from 'react';
import { localDateKey } from '@/shared/utils/localDate';

type DateRefreshSession = {
  timer: ReturnType<typeof setTimeout> | null;
  active: boolean;
  onDate: (date: string) => void;
};

/** 每次根据当地的下一个午夜重新排程，避免夏令时下固定 24 小时的误差。 */
function refreshLocalDate(session: DateRefreshSession): void {
  if (!session.active) {
    return;
  }

  const now = new Date();

  session.onDate(localDateKey(now));

  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  session.timer = setTimeout(
    refreshLocalDate,
    Math.max(1, midnight.getTime() - now.getTime()),
    session,
  );
}

/** 页面决定何时启用及收到日期后如何更新；此 Hook 只拥有当前订阅的计时器。 */
export function useLocalDateRefresh(active: boolean, onDate: (date: string) => void): void {
  useEffect(() => {
    if (!active) {
      return;
    }

    const session: DateRefreshSession = { timer: null, active: true, onDate };

    refreshLocalDate(session);

    return () => {
      session.active = false;

      if (session.timer !== null) {
        clearTimeout(session.timer);
      }
    };
  }, [active, onDate]);
}
