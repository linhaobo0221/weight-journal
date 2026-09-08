/** 三个值均为克；这是绘图范围，不是用户测量值。 */
export type TrendAxis = { minimum: number; maximum: number; span: number };

// 纵轴参数统一使用克；不随 kg / 斤 / lb 的显示单位重新定义物理跨度。
// 至少展示 2 kg，避免单点、全等值或很小的波动占满整个绘图区。
const minimumSpanGrams = 2000;

// 真实最高值与最低值之间的距离，最多占纵轴总高度的 70%。
const maximumOccupancyPercent = 70;

// 围绕真实范围居中扩展时，上下两侧分别至少保留 0.2 kg。
const edgePaddingGrams = 200;

// 只将跨度向上取整到 0.1 kg，减小跨过取整边界时的缩放跳变。
const spanStepGrams = 100;

/**
 * 为晨晚两条线计算共用的显示纵轴，返回的边界与跨度均以克为单位。
 *
 * minimumGrams / maximumGrams 是当前整周或整月内全部晨晚记录的真实极值，
 * 不是选中日的值，也不是图卡上的晨重平均值。日期、记录天数、目标体重
 * 和显示单位都不参与计算；补入原有极值之间的记录不会改变纵轴。
 *
 * 例如真实范围为 61.0–62.4 kg，显示跨度为 2 kg，显示边界为 60.7–62.7 kg。
 * 这些边界只用于绘图留白，图卡“最高 / 最低”仍显示真实的 62.4 / 61.0 kg。
 */
export function buildTrendAxis(
  minimumGrams: number | null,
  maximumGrams: number | null,
): TrendAxis | null {
  // 任一极值缺失时不生成虚构刻度；空图由绘图层保留网格和缺省文字。
  if (minimumGrams === null || maximumGrams === null) {
    return null;
  }

  // 数据层保存整数克；拒绝非法极值，避免 NaN、倒置范围等传播到 SVG 坐标。
  if (
    !Number.isSafeInteger(minimumGrams) ||
    !Number.isSafeInteger(maximumGrams) ||
    minimumGrams <= 0 ||
    maximumGrams < minimumGrams
  ) {
    throw new Error('INVALID_TREND_EXTREMA');
  }

  const rangeGrams = maximumGrams - minimumGrams;

  // 三个约束同时满足，取其中要求最大的跨度：
  // 1. 最小跨度；2. rangeGrams / spanGrams <= 70%；3. 原始范围 + 上下两份留白。
  // rangeGrams 为 0 时也能得到非零跨度，因此单点和全等值不会导致除零。
  const requiredSpanGrams = Math.max(
    minimumSpanGrams,
    (rangeGrams * 100) / maximumOccupancyPercent,
    rangeGrams + edgePaddingGrams * 2,
  );

  // 向上取整保证不会压缩掉已经需要的留白，额外扩展小于一个 100 克档位。
  const spanGrams = Math.ceil(requiredSpanGrams / spanStepGrams) * spanStepGrams;
  // 保留真实中点，不取整到 0.5 kg；极值微调时中心也随之微调。
  // 显示边界可以包含半克，不要求像持久化的测量值一样为整数克。
  const midpointGrams = minimumGrams + rangeGrams / 2;
  // 极宽范围可能使下边界小于零；此时整体向上平移，保留完整跨度。
  // 触及零点后不再保证围绕真实中点对称，下方留白也受物理零点限制。
  const lowerGrams = Math.max(0, midpointGrams - spanGrams / 2);

  return { minimum: lowerGrams, maximum: lowerGrams + spanGrams, span: spanGrams };
}
