import { View } from 'react-native';
import { fillWidth, styles } from './GoalProgressTrack.styles';

type Props = {
  readonly percent: number | null;
  readonly label: string;
  readonly loading: boolean;
  readonly variant: 'summary' | 'detail';
};

/** 主卡和详情共用缺测、进度与读屏合同，轨道颜色及粗细由对应 Figma 变体决定。 */
export function GoalProgressTrack({ percent, label, loading, variant }: Props) {
  return (
    <View
      style={[styles.track, variant === 'summary' ? styles.summary : styles.detail]}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading }}
      accessibilityValue={percent === null ? { text: '—' } : { min: 0, max: 100, now: percent }}
    >
      {percent !== null && <View style={[styles.fill, fillWidth(percent)]} />}
    </View>
  );
}
