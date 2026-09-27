import { localMonthRange, offsetDate } from '@/shared/utils/localDate';

// 所有样例都保存整数克。元组位置固定为晨重、晚重，null 表示该时段没有记录。
// 两项均为 null 的日期只描述缺测，转换为 WeightRecord 时不会创建空记录。
type WeightPair = readonly [morning: number | null, evening: number | null];

export type MockWeightDay = { date: string; weights: WeightPair };

/**
 * 一个可由环境变量选择的固定预览场景。
 * id 对应 EXPO_PUBLIC_WEIGHT_MOCK_SCENARIO；完整可选值及中文说明见 mobile/.env.example。
 * today 只决定预览页的周月范围；createDays 在查询时生成数据，不在模块加载时生成全部场景。
 */
export type MockWeightScenario = {
  id: string;
  today: string;
  createDays: () => MockWeightDay[];
};

// 31 天的基础缓慢下降样例，短周期取所需前缀，完整月份按实际天数取值。
// 原始基准保留晚重较高的形态，反转 / 交叉由独立场景覆盖，便于逐组对照。
// 不使用随机数，使切换周月、重新聚焦和重复读取时数值保持一致。
const dailyWeightsGrams: readonly WeightPair[] = [
  [62400, 62800],
  [62300, 62700],
  [62500, 62900],
  [62400, 62800],
  [62200, 62700],
  [62300, 62600],
  [62200, 62600],
  [62100, 62500],
  [62300, 62700],
  [62200, 62600],
  [62000, 62400],
  [62100, 62500],
  [62000, 62300],
  [61900, 62300],
  [62100, 62500],
  [62000, 62400],
  [61800, 62200],
  [61900, 62300],
  [61800, 62200],
  [61700, 62100],
  [61900, 62300],
  [61800, 62200],
  [61600, 62000],
  [61700, 62100],
  [61600, 62000],
  [61500, 61900],
  [61700, 62100],
  [61600, 62000],
  [61400, 61800],
  [61500, 61900],
  [61400, 61800],
];

// 14 天的交叉基准：包含晨重较高、晚重较高、连续反转和相等。
// 保留每个值原有的晨晚身份，让图表直接按数值关系交叉，不在样例生成时交换时段。
const crossingWeightsGrams = [
  [62400, 62100],
  [62000, 62500],
  [62300, 61900],
  [62200, 62400],
  [62100, 62300],
  [62500, 62200],
  [62200, 62000],
  [62000, 62300],
  [62400, 62100],
  [62200, 62500],
  [62300, 62300],
  [62500, 62000],
  [62100, 62400],
  [62400, 62000],
] as const;

// 为上一月增加固定且不同的晨晚偏移，使“对比上月”有可辨认的差额而非处处为零。
const previousMonthOffsetsGrams = [
  [700, 1000],
  [900, 800],
  [600, 1100],
  [1000, 700],
  [800, 1200],
  [1100, 900],
  [500, 600],
] as const;

// 选择周日作为大部分样例的预览今天，保证 7 / 14 天场景能看到完整的本周。
const previewSunday = '2026-05-17';

// 场景注册表只描述预览输入，不包含任何图表算法分支。
// 稀疏程度、晨晚交叉、缺测、数值边界和日历边界均经由应用原有模型处理。
const scenarios: readonly MockWeightScenario[] = [
  {
    id: 'screenshot',
    today: '2026-09-07',

    createDays: () => [
      { date: '2026-09-06', weights: [62400, 61000] },
      { date: '2026-09-07', weights: [61900, 62300] },
    ],
  },

  { id: 'empty', today: previewSunday, createDays: () => [] },

  {
    id: 'one-point',
    today: previewSunday,
    createDays: () => daysEndingAt(previewSunday, 1, () => [62300, null]),
  },

  {
    id: 'one-day',
    today: previewSunday,
    createDays: () => daysEndingAt(previewSunday, 1, () => [62100, 62400]),
  },

  {
    id: 'three-days',
    today: previewSunday,
    createDays: () => daysEndingAt(previewSunday, 3),
  },

  {
    id: 'seven-days',
    today: previewSunday,
    createDays: () => daysEndingAt(previewSunday, 7),
  },

  {
    id: 'fourteen-days',
    today: previewSunday,
    createDays: () => daysEndingAt(previewSunday, 14),
  },

  {
    id: 'full-month',
    today: '2026-05-31',
    createDays: () => monthWithComparison('2026-05-31'),
  },

  {
    id: 'one-day-reversed',
    today: previewSunday,
    createDays: () => daysEndingAt(previewSunday, 1, () => [62400, 62000]),
  },

  {
    id: 'crossing-three-days',
    today: previewSunday,
    createDays: () => daysEndingAt(previewSunday, 3, (index) => crossingWeightsGrams[index]),
  },

  {
    id: 'morning-higher',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 14, (index) => [
        62300 + (index % 3) * 100,
        62000 + (index % 2) * 100,
      ]),
  },

  {
    id: 'crossing',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(
        previewSunday,
        crossingWeightsGrams.length,
        (index) => crossingWeightsGrams[index],
      ),
  },

  {
    id: 'crossing-month',
    today: '2026-05-31',

    createDays: () => [
      ...completeMonth('2026-04', true),

      ...daysEndingAt('2026-05-31', 31, (index) => {
        // 重复交叉基准并逐周下降 0.1 kg；两个时段减去相同值，保留当天的高低关系。
        const [morning, evening] = crossingWeightsGrams[index % crossingWeightsGrams.length];
        const decline = Math.floor(index / 7) * 100;

        return [morning - decline, evening - decline];
      }),
    ],
  },

  {
    id: 'crossing-equal',
    today: previewSunday,

    createDays: () => {
      // 两个相等端点还会形成重合线段，用来观察“相等 → 再反转”和选中读数。
      const weights: readonly WeightPair[] = [
        [62400, 62100],
        [62200, 62200],
        [62100, 62400],
        [62300, 62300],
        [62300, 62300],
        [62400, 62100],
        [62200, 62400],
      ];

      return daysEndingAt(previewSunday, weights.length, (index) => weights[index]);
    },
  },

  {
    id: 'crossing-gaps',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, crossingWeightsGrams.length, (index) => {
        // 同时覆盖整日缺测和单时段缺测；晨晚曲线各自连接已有记录，缺测日期不补点。
        if (index === 4 || index === 10) {
          return [null, null];
        }

        const [morning, evening] = crossingWeightsGrams[index];

        return [
          index === 5 || index === 9 ? null : morning,
          index === 3 || index === 12 ? null : evening,
        ];
      }),
  },

  {
    id: 'flat',
    today: previewSunday,
    createDays: () => daysEndingAt(previewSunday, 14, () => [62300, 62300]),
  },

  {
    id: 'tiny-change',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 14, (index) => [
        62200 + (index % 3) * 100,
        62200 + ((index + 1) % 3) * 100,
      ]),
  },

  {
    id: 'morning-only',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 14, (index) => [dailyWeightsGrams[index][0], null]),
  },

  {
    id: 'evening-only',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 14, (index) => [null, dailyWeightsGrams[index][1]]),
  },

  {
    id: 'gaps',
    today: '2026-05-31',

    createDays: () => [
      { date: '2026-05-02', weights: [62400, 62800] },
      { date: '2026-05-03', weights: [62200, null] },
      { date: '2026-05-08', weights: [null, 62500] },
      { date: '2026-05-12', weights: [62100, 62600] },
      { date: '2026-05-13', weights: [62200, 62500] },
      { date: '2026-05-16', weights: [62000, null] },
      { date: '2026-05-17', weights: [null, 62400] },
      { date: '2026-05-20', weights: [61900, 62300] },
      { date: '2026-05-21', weights: [62000, 62400] },
      { date: '2026-05-27', weights: [61800, null] },
      { date: '2026-05-29', weights: [null, 62200] },
      { date: '2026-05-31', weights: [61700, 62100] },
    ],
  },

  {
    id: 'rising',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 14, (index) => [60000 + index * 200, 60400 + index * 200]),
  },

  {
    id: 'large-change',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 14, (index) =>
        index === 10 ? [70000, 71000] : dailyWeightsGrams[index],
      ),
  },

  {
    id: 'center-before',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 2, (index) => [index === 0 ? 62000 : 62400, null]),
  },

  {
    id: 'center-after',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 2, (index) => [index === 0 ? 62000 : 62500, null]),
  },

  {
    id: 'span-before',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 2, (index) => [index === 0 ? 61000 : 62300, null]),
  },

  {
    id: 'span-after',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 2, (index) => [index === 0 ? 61000 : 62400, null]),
  },

  {
    id: 'backfill-before',
    today: previewSunday,
    createDays: () => backfilledDays().filter((_, index) => index === 7 || index === 13),
  },

  { id: 'backfill-after', today: previewSunday, createDays: backfilledDays },

  {
    id: 'month-28',
    today: '2026-02-28',
    createDays: () => monthWithComparison('2026-02-28'),
  },

  {
    id: 'month-29',
    today: '2024-02-29',
    createDays: () => monthWithComparison('2024-02-29'),
  },

  {
    id: 'month-30',
    today: '2026-04-30',
    createDays: () => monthWithComparison('2026-04-30'),
  },

  {
    id: 'week-cross-month',
    today: '2026-08-02',
    createDays: () => [...completeMonth('2026-07', true), ...daysEndingAt('2026-08-02', 2)],
  },

  {
    id: 'week-cross-year',
    today: '2027-01-03',
    createDays: () => [...completeMonth('2026-12', true), ...daysEndingAt('2027-01-03', 3)],
  },

  {
    id: 'missing-comparison',
    today: '2026-03-31',

    createDays: () => [
      { date: '2026-02-27', weights: [63200, null] },
      { date: '2026-02-28', weights: [null, 63400] },
      { date: '2026-03-20', weights: [62700, 63100] },
      { date: '2026-03-21', weights: [62600, null] },
      { date: '2026-03-23', weights: [null, 63000] },
      { date: '2026-03-24', weights: [62500, 62900] },
      ...daysEndingAt('2026-03-31', 5),
    ],
  },

  {
    id: 'range-limits',
    today: previewSunday,

    createDays: () =>
      daysEndingAt(previewSunday, 2, (index) => (index === 0 ? [20000, 20100] : [299900, 300000])),
  },
];

/**
 * 生成截至 today 的连续 count 天；index 从最早一天的 0 开始。
 * 默认使用基础样例，特殊形态通过 weightsAt 提供；每个日期仍保留独立位置。
 */
function daysEndingAt(
  today: string,
  count: number,
  weightsAt: (index: number) => WeightPair = (index) => dailyWeightsGrams[index],
): MockWeightDay[] {
  return Array.from({ length: count }, (_, index) => ({
    date: offsetDate(today, index - count + 1),
    weights: weightsAt(index),
  }));
}

/** 按真实月末生成 28–31 天，comparison 仅控制是否加上固定的上一月偏移。 */
function completeMonth(month: string, comparison = false): MockWeightDay[] {
  const { end } = localMonthRange(`${month}-01`);

  return daysEndingAt(end, Number(end.slice(8)), (index) => {
    const [morning, evening] = dailyWeightsGrams[index];
    const offsets = previousMonthOffsetsGrams[index % previousMonthOffsetsGrams.length];

    return [
      morning === null ? null : morning + (comparison ? offsets[0] : 0),
      evening === null ? null : evening + (comparison ? offsets[1] : 0),
    ];
  });
}

/**
 * 合并当前完整月份与上一月比较数据，供查询入口按范围筛选。
 * 调用此构造器的场景将 today 设为月末，确保完整月的数据不晚于预览今天。
 */
function monthWithComparison(today: string): MockWeightDay[] {
  const { start } = localMonthRange(today);

  return [
    ...completeMonth(offsetDate(start, -1).slice(0, 7), true),
    ...completeMonth(today.slice(0, 7)),
  ];
}

/** 构造补录前后共用的数据；新增记录限制在原有极值内，用来观察密度变化是否影响纵轴。 */
function backfilledDays(): MockWeightDay[] {
  return daysEndingAt(previewSunday, 14, (index) => {
    // 两个原始记录日都留在当前周内，补录后周图和月图的极值都仍是 61.0–62.4 kg。
    if (index === 7) {
      return [61000, 62400];
    }

    if (index === 13) {
      return [61900, 62300];
    }

    return [61200 + (index % 5) * 200, 61600 + (index % 5) * 100];
  });
}

/**
 * 按 env 中的完整场景名查找，允许首尾空白，未设置或空白时默认使用 screenshot。
 * 未知名称返回 null，由已开启 mock 的 Controller 报错；不静默改用另一场景或真数据。
 * 返回注册表中的稳定对象，不执行 createDays，也不在这里决定某个页面是否开启 mock。
 */
export function findMockWeightScenario(value: string | undefined): MockWeightScenario | null {
  const id = value?.trim() || 'screenshot';

  return scenarios.find((scenario) => scenario.id === id) ?? null;
}
