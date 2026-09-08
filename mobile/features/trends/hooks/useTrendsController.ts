import { useLocales } from 'expo-localization';
import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createMockWeightRecords,
  findMockWeightScenario,
  readWeightRange,
} from '@/features/records';
import { useAppSettings } from '@/features/settings';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useLocalDateRefresh } from '@/shared/hooks/useLocalDateRefresh';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { localDateKey } from '@/shared/utils/localDate';
import { presentTrend, type TrendPresentation } from '../model/trendPresentation';
import { type TrendPeriod, trendRanges } from '../model/trendRange';
import { buildTrendSnapshot, type TrendSnapshot } from '../model/trendSnapshot';

// data 是最近一次成功读取的完整快照。刷新期间仍可保留 data，
// 因此 loading / error 与是否已有内容分开表示，读取失败不等于没有记录。
type LoadState = { data: TrendSnapshot | null; loading: boolean; error: boolean };

type Selection = {
  period: TrendPeriod;
  date: string;
  // 只在周月切换的交叉淡入期间保留旧呈现；不是另一份持久化业务数据。
  previous: TrendPresentation | null;
  // 每次切换递增，旧动画结束回调不能清理新一轮的过渡内容。
  transition: number;
};

/**
 * 趋势页的状态与动作入口，负责数据源选择、读取生命周期、周月切换和选日。
 *
 * 读取路径：refresh → SQLite / 内存 mock → buildTrendSnapshot → presentTrend → 页面。
 * 交互路径：周月按钮 / 图表手势 → selectPeriod / selectDay → 重新派生呈现。
 * 计算规则在 model，SVG 和文字在 ui，连续动画在各自 Hook；浏览动作不写数据库。
 */
export function useTrendsController() {
  const { settings } = useAppSettings();
  const locales = useLocales();
  const focused = useIsFocused();
  const { appActive } = useMotionPreferences();

  // Tab 可能保持挂载，只有当前页可见且 App 在前台时才处理刷新和用户动作。
  const active = focused && appActive;

  const [deviceToday, setDeviceToday] = useState(() => localDateKey(new Date()));

  // Expo 会在打包时替换 EXPO_PUBLIC_* 的直接属性访问；只有字符串 '1' 开启 mock。
  // 场景名只在已开启时解析，关闭后仍读取真实 SQLite，不受场景名或预览日期影响。
  const mockEnabled = process.env.EXPO_PUBLIC_TRENDS_MOCK === '1';

  const mockScenario = mockEnabled
    ? findMockWeightScenario(process.env.EXPO_PUBLIC_WEIGHT_MOCK_SCENARIO)
    : null;

  // 固定预览日期使月初也能查看完整月样例，仅用于本页，不修改设备时钟或录入日期。
  const today = mockScenario?.today ?? deviceToday;

  const [load, setLoad] = useState<LoadState>({ data: null, loading: true, error: false });

  const [selection, setSelection] = useState<Selection>({
    period: 'week',
    date: today,
    previous: null,
    transition: 0,
  });

  const requestId = useRef(0);

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];
  const trendData = load.data?.[selection.period];

  // 新日期的数据尚未读回时继续使用旧快照的日期，避免“新日期 + 旧记录”的组合。
  const date = trendData?.days.some((day) => day.date === selection.date)
    ? selection.date
    : (load.data?.today ?? today);

  const presentation = useMemo(
    () =>
      trendData && settings
        ? presentTrend({ data: trendData, selectedDate: date, settings, language, copy })
        : null,
    [trendData, date, settings, language, copy],
  );

  // 首次加载、重新聚焦、回到前台、日期变化及手动重试共用此读取入口。
  const refresh = useCallback(async () => {
    if (!active) {
      return;
    }

    const id = ++requestId.current;

    // 开始刷新只更新读取状态，保留已有完整快照，让页面继续展示已知结果。
    setLoad((current) => ({ ...current, loading: true }));

    try {
      // 拼错场景名属于配置错误，走现有重试界面；不能悄悄回退真数据造成混淆。
      if (mockEnabled && !mockScenario) {
        throw new Error('INVALID_MOCK_WEIGHT_SCENARIO');
      }

      const query = trendRanges(today).query;

      const records = mockScenario
        ? createMockWeightRecords(query, mockScenario)
        : await readWeightRange(query.start, query.end);

      // 新请求、离页或后台会使代次失效。旧查询即使完成，也不能覆盖当前页面状态。
      if (id !== requestId.current) {
        return;
      }

      const snapshot = buildTrendSnapshot(records, today);

      // 一次发布周月两份数据，确保图线、刻度和下方统计来自同一批记录。
      setLoad({ data: snapshot, loading: false, error: false });
      setSelection((current) => ({ ...current, previous: null }));
    } catch {
      // 同样过滤旧请求的错误；当前请求失败则保留上一次 data，单独显示错误与重试。
      if (id === requestId.current) {
        setLoad((current) => ({ ...current, loading: false, error: true }));
      }
    }
  }, [active, today, mockEnabled, mockScenario]);

  // 周月数据已在同一次 refresh 中准备好，切换只选择视图，不重新读库。
  // 若当前日期不在新范围内则回到快照的今天；旧呈现交给 M05 做完整内容交叉淡入。
  const selectPeriod = useCallback(
    (period: TrendPeriod) => {
      if (!active || !presentation || !load.data || period === selection.period) {
        return;
      }

      const next = load.data[period];

      setSelection({
        period,
        date: next.days.some((day) => day.date === date) ? date : load.data.today,
        previous: presentation,
        transition: selection.transition + 1,
      });
    },
    [active, presentation, load, selection, date],
  );

  // 手势和读屏都传入完整日期数组的索引。选中空日期也是合法的，读数会显示“—”。
  // 这里只更新日期，不修改记录、极值或纵轴；周月过渡期间暂停选择，避免索引错位。
  const selectDay = useCallback(
    (index: number) => {
      const day = trendData?.days[index];

      if (active && !selection.previous && day) {
        setSelection((current) =>
          current.period === trendData.period ? { ...current, date: day.date } : current,
        );
      }
    },
    [trendData, active, selection],
  );

  // 动画回调只能结束对应代次的过渡，避免快速连续切换时旧回调移除新画面。
  const finishTransition = useCallback((transition: number) => {
    setSelection((current) =>
      current.transition === transition ? { ...current, previous: null } : current,
    );
  }, []);

  // 聚焦 / 回前台时核对日期，并预约下一个当地午夜；使用实际午夜而非固定 24 小时。
  // mock 的 today 固定，但真实模式跨日后会更新 refresh 依赖并重新查询。
  useLocalDateRefresh(active, setDeviceToday);

  useEffect(() => {
    void refresh();

    return () => {
      // 使结果失效，不是取消已经交给 SQLite 的底层读取。
      requestId.current += 1;
    };
  }, [refresh]);

  return {
    ready: settings !== null,
    language,
    copy,
    active,
    loading: load.loading,
    error: load.error,
    presentation,
    selection,
    selectDay,
    selectPeriod,
    finishTransition,
    retry: refresh,
  };
}
