import { useCallback, useLayoutEffect, useRef } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { type SharedValue, useAnimatedProps, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { TrendChartGeometry } from '../model/trendChart';

type ChooseTrendDateOptions = {
  count: number;
  left: number;
  right: number;
  selected: SharedValue<number>;
  generation: SharedValue<number>;
  publish: (next: number, version: number) => void;
  x: number;
};

type Props = {
  index: number;
  // 完整日期数（周为 7，月为 28–31），不是当前有记录的日期数。
  count: number;
  width: number;
  geometry: TrendChartGeometry;
  enabled: boolean;
  onSelect: (index: number) => void;
  // 周期类型 + 范围起点，用来区分“本月第 3 天”和“本周第 3 天”等不同索引空间。
  scope: string;
};

function chooseTrendDate({
  count,
  left,
  right,
  selected,
  generation,
  publish,
  x,
}: ChooseTrendDateOptions): void {
  'worklet';

  // 将绘图区横坐标归一化，再乘以日期间隔数并四舍五入，最后限制在首尾日期内。
  // 空日期同样有索引，不能只在实际记录点之间跳转，否则会改变日历横轴语义。
  const next = Math.max(
    0,
    Math.min(count - 1, Math.round(((x - left) / (right - left)) * (count - 1))),
  );

  if (next !== selected.value) {
    selected.value = next;
    // 先让 UI 线程更新选中反馈，再通知 React 更新下方日期和晨晚读数。
    scheduleOnRN(publish, next, generation.value);
  }
}

/**
 * 在 UI 线程把触摸位置吸附到最近的日历日期，并驱动选中带和晨晚点径。
 * 只有日期索引发生变化时才回传 React，更新文字读数；不按触摸帧频反复 setState。
 * 与绘图层使用同一 left / right 和日期数，确保手指位置、选中带和记录点对齐。
 */
export function useTrendSelection({
  index,
  count,
  width,
  geometry,
  enabled,
  onSelect,
  scope,
}: Props) {
  const selected = useSharedValue(index);
  const dragging = useSharedValue(false);
  const generation = useSharedValue(0);

  const session = useRef({ scope, enabled, generation: 0 });

  const { left, right, bandWidth } = geometry;

  const publish = useCallback(
    (next: number, version: number) => {
      if (session.current.enabled && version === session.current.generation) {
        onSelect(next);
      }
    },
    [onSelect],
  );

  // 跨线程投递不是即时执行：周月切换或控件禁用后，已排队的旧手势消息需要失效。
  // UI 线程捕获 generation，React 侧 publish 再核对会话，避免旧索引影响新范围。
  useLayoutEffect(() => {
    session.current = { scope, enabled, generation: session.current.generation + 1 };
    generation.value = session.current.generation;

    return () => {
      session.current.generation += 1;
    };
  }, [scope, enabled, generation]);

  // 非拖动时接受 Controller 的选中索引（例如周月切换或读屏操作）。
  // 拖动中由 UI 线程保持即时位置，避免稍后到达的 React 索引把选中带拉回去。
  useLayoutEffect(() => {
    if (!enabled) {
      dragging.value = false;
    }

    if (!dragging.value) {
      selected.value = index;
    }
  }, [index, enabled, dragging, selected]);

  // 横移超过 4 才激活拖动；激活前纵移超过 10 则失败，让页面纵向滚动接管。
  const pan = Gesture.Pan()
    .enabled(enabled)
    .activeOffsetX([-4, 4])
    .failOffsetY([-10, 10])
    .onStart((event) => {
      dragging.value = true;
      chooseTrendDate({ count, left, right, selected, generation, publish, x: event.x });
    })
    .onUpdate((event) =>
      chooseTrendDate({ count, left, right, selected, generation, publish, x: event.x }),
    )
    .onFinalize(() => {
      dragging.value = false;
    });

  const tap = Gesture.Tap()
    .enabled(enabled)
    .onEnd((event, success) => {
      if (success) {
        chooseTrendDate({ count, left, right, selected, generation, publish, x: event.x });
      }
    });

  // 选中带以日期点为中心；靠近右边缘时限制矩形位置，避免带子越出容器。
  // 这里只调整装饰带，不移动真实数据点，也不插值体重。
  const bandProps = useAnimatedProps(() => {
    const x = left + (selected.value * (right - left)) / (count - 1);

    return {
      x: Math.max(left - bandWidth / 2, Math.min(width - 2 - bandWidth, x - bandWidth / 2)),
    };
  });

  // 点击与拖动竞争一次触摸，避免一个操作同时触发两种选择手势。
  return { selected, bandProps, gesture: Gesture.Race(pan, tap) };
}
