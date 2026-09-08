import { useCallback, useMemo } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import { useAnimatedProps } from 'react-native-reanimated';
import { runOnUISync } from 'react-native-worklets';
import { timeWheel } from '@/shared/constants/timeWheel';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useTimeWheel } from '@/shared/hooks/useTimeWheel';
import { formatTimePart } from '@/shared/utils/timeWheel';

type Props = Readonly<{ initialMinuteOfDay: number; active: boolean }>;

type StopColumns = Readonly<{ hour: () => number; minute: () => number }>;

type ResetColumns = Readonly<{
  minuteOfDay: number;
  hour: (value: number) => void;
  minute: (value: number) => void;
}>;

function stopTimePicker({ hour, minute }: StopColumns): number {
  'worklet';

  return hour() * 60 + minute();
}

function resetTimePicker({ minuteOfDay, hour, minute }: ResetColumns): void {
  'worklet';
  hour(Math.floor(minuteOfDay / 60));
  minute(minuteOfDay % 60);
}

/** 共用两列、预览和原子停止；不持有业务草稿、路由或持久化。 */
export function useTimePicker({ initialMinuteOfDay, active }: Props) {
  const { appActive, reduceMotion } = useMotionPreferences();
  const { fontScale } = useWindowDimensions();

  // 两列共用稳定的父级手势，轮内拖动优先于页面纵向滚动。
  const scrollGesture = useMemo(() => Gesture.Native(), []);

  const scale = Math.max(1, Math.min(fontScale, 1.5));

  const options = {
    active: active && appActive,
    reduceMotion,
    rowHeight: timeWheel.rowHeight * scale,
    scrollGesture,
  };

  const hour = useTimeWheel({
    ...options,
    initialValue: Math.floor(initialMinuteOfDay / 60),
    count: 24,
  });

  const minute = useTimeWheel({ ...options, initialValue: initialMinuteOfDay % 60, count: 60 });

  const { selected: selectedHour, stopOnUI: stopHour, resetOnUI: resetHour } = hour;
  const { selected: selectedMinute, stopOnUI: stopMinute, resetOnUI: resetMinute } = minute;

  const displayProps = useAnimatedProps(() => {
    const text = `${formatTimePart(selectedHour.get())}:${formatTimePart(selectedMinute.get())}`;

    return { text, defaultValue: text };
  });

  const stop = useCallback(() => {
    const columns = { hour: stopHour, minute: stopMinute };

    // 保存期间也只取同一次 UI 操作中的两列值，不依赖上一帧 React 读屏快照。
    return Platform.OS === 'web' ? stopTimePicker(columns) : runOnUISync(stopTimePicker, columns);
  }, [stopHour, stopMinute]);

  const reset = useCallback(
    (minuteOfDay: number) => {
      const columns = { minuteOfDay, hour: resetHour, minute: resetMinute };

      // 新会话先失效两列旧回调，再一起恢复合法时间，避免跨时段串值。
      if (Platform.OS === 'web') {
        resetTimePicker(columns);
      } else {
        runOnUISync(resetTimePicker, columns);
      }
    },
    [resetHour, resetMinute],
  );

  return { hour, minute, scale, reduceMotion, scrollGesture, displayProps, stop, reset };
}
