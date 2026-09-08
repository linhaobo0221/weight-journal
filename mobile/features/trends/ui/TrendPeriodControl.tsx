import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { motion } from '@/shared/constants/motion';
import { useSelectionIndicator } from '@/shared/hooks/useSelectionIndicator';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import type { TrendPeriod } from '../model/trendRange';
import { indicatorWidth, styles } from './TrendPeriodControl.styles';

type Props = {
  period: TrendPeriod;
  language: AppLanguage;
  copy: Translations['trends'];
  active: boolean;
  enabled: boolean;
  onSelect: (period: TrendPeriod) => void;
};

/**
 * 受控的本周 / 本月切换按钮：只发出 onSelect 意图，数据和周期由 Controller 决定。
 * 选中胶囊复用共通 useSelectionIndicator，使用 M05 参数及统一 Reduce Motion 处理。
 */
export function TrendPeriodControl({ period, language, copy, active, enabled, onSelect }: Props) {
  const [width, setWidth] = useState(0);

  // 总宽度扣除左右各 4 的内距和中间 4 的间隔，再等分两项。
  // 指示器已有 left: 4，月选项只需再向右移动一项宽度加间隔。
  const itemWidth = Math.max(0, (width - 12) / 2);

  const indicator = useSelectionIndicator({
    x: period === 'week' ? 0 : itemWidth + 4,
    width: itemWidth,
    active,
    durationMs: motion.M05.indicatorDuration,
    easing: motion.M05.easing,
  });

  return (
    <View
      style={styles.control}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessibilityRole="tablist"
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.indicator, indicatorWidth(itemWidth), indicator]}
      />

      {(['week', 'month'] as const).map((key) => (
        <Pressable
          key={key}
          style={styles.option}
          onPress={() => onSelect(key)}
          disabled={!enabled}
          accessibilityRole="tab"
          accessibilityState={{ selected: key === period, disabled: !enabled }}
          accessibilityLabel={copy[key].tab}
          testID={`trends-${key}`}
        >
          <View style={styles.labelSlot}>
            <AppText
              language={language}
              weight={key === 'week' ? 'medium' : 'regular'}
              style={[styles.label, key === period && styles.selected]}
            >
              {copy[key].tab}
            </AppText>
          </View>
        </Pressable>
      ))}
    </View>
  );
}
