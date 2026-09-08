import { isLocalDateKey, localMonthRange } from '@/shared/utils/localDate';
import { isWeightRecordValid, recordPeriods, type WeightRecord } from '../model/weightRecord';
import type { MockWeightScenario } from './mockWeightScenarios';

/**
 * 将按天定义的固定样例转换为应用已有的 WeightRecord 合同。
 * 趋势与统计复用此转换，因此同一天、同一时段的值保持一致；整个过程只使用内存。
 * 场景错误直接抛出，交给页面显示读取错误，不用跳过非法行掩盖样例问题。
 */
function scenarioRecords(scenario: MockWeightScenario): WeightRecord[] {
  if (!isLocalDateKey(scenario.today)) {
    throw new Error('INVALID_MOCK_WEIGHT_DATE');
  }

  const dates = new Set<string>();
  const records: WeightRecord[] = [];

  for (const day of scenario.createDays()) {
    // 日期必须真实存在、不能晚于场景的预览今天，也不能在同一场景中重复定义。
    if (!isLocalDateKey(day.date) || day.date > scenario.today || dates.has(day.date)) {
      throw new Error('INVALID_MOCK_WEIGHT_DATE');
    }

    dates.add(day.date);

    for (const [index, period] of recordPeriods.entries()) {
      // 元组顺序固定为晨、晚，不按体重大小排序；null 只表示该时段缺测，不生成记录。
      const grams = day.weights[index];

      if (grams === null) {
        continue;
      }

      // 固定的 UTC 时刻与 mutationId 只用于满足记录结构并让样例可重复。
      // 它们不是用户的实际测量时刻或保存命令，也不会进入数据库。
      const recordedAt = Date.parse(`${day.date}T${period === 'morning' ? '07' : '21'}:00:00Z`);

      const record = {
        date: day.date,
        period,
        grams,
        recordedAt,
        utcOffsetMinutes: 0,
        updatedAt: recordedAt,
        revision: 1,
        mutationId: `00000000-0000-4000-8000-${day.date.replaceAll('-', '')}000${index + 1}`,
      };

      // 复用真实记录的合法性校验，包括整数克范围、日期、时段和标识格式。
      if (!isWeightRecordValid(record)) {
        throw new Error('INVALID_MOCK_WEIGHT_RECORD');
      }

      records.push(record);
    }
  }

  // 与只读 SQL 的 ORDER BY record_date, period 一致；模型仍按日期 + 时段取值。
  return records.sort((a, b) => a.date.localeCompare(b.date) || a.period.localeCompare(b.period));
}

/**
 * 趋势页的 mock 读取入口，按包含首尾日的查询范围筛选固定场景。
 * 先生成同一份场景再筛选，避免查询范围变化时重新编号导致同一天的体重改变。
 * 与 readWeightRange 一样限制为 1–70 个日历日，可覆盖周月视图及其上一周期。
 */
export function createMockWeightRecords(
  range: { start: string; end: string },
  scenario: MockWeightScenario,
): WeightRecord[] {
  // 使用 UTC 中午算天数，避免本地夏令时带来 23 / 25 小时日；加一包含两个端点。
  const dayCount =
    (Date.parse(`${range.end}T12:00:00Z`) - Date.parse(`${range.start}T12:00:00Z`)) / 86_400_000 +
    1;

  if (!isLocalDateKey(range.start) || !isLocalDateKey(range.end) || dayCount < 1 || dayCount > 70) {
    throw new Error('INVALID_MOCK_WEIGHT_RANGE');
  }

  return scenarioRecords(scenario).filter(
    (record) => record.date >= range.start && record.date <= range.end,
  );
}

/**
 * 统计页复用同一场景，模拟 readCalendarMonth 的“本月记录 + 两个时段的最近月前记录”。
 * 月前记录只用于该时段本月首条记录的差额，不应纳入本月均值、极值或记录天数。
 * 最多返回 31 × 2 条月内记录和两个前序记录，不限于月初前一天是否有记录。
 */
export function createMockCalendarMonth(
  month: string,
  scenario: MockWeightScenario,
): WeightRecord[] {
  if (!isLocalDateKey(`${month}-01`)) {
    throw new Error('INVALID_MOCK_WEIGHT_MONTH');
  }

  const { start, end } = localMonthRange(`${month}-01`);
  const records = scenarioRecords(scenario);
  const predecessors = new Map<string, WeightRecord>();

  // records 已按日期升序排列，持续覆盖同一时段，最后留下的就是月前最近记录。
  for (const record of records) {
    if (record.date < start) {
      predecessors.set(record.period, record);
    }
  }

  return records.filter(
    (record) =>
      (record.date >= start && record.date <= end) || predecessors.get(record.period) === record,
  );
}
