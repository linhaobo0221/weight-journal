import Animated from 'react-native-reanimated';
import RulerTicks from '@/assets/onboarding/ruler-ticks.svg';
import { measurementRuler } from '@/features/onboarding/constants/measurementRuler';
import { useGoalRulerTile } from '@/features/onboarding/hooks/useGoalRulerArtwork';
import { colors } from '@/shared/constants/designTokens';
import { styles } from './GoalRuler.styles';

/** 裁剪原始 SVG 图块；相邻图块不重复绘制半透明边界线。 */
export function GoalRulerTile(props: Parameters<typeof useGoalRulerTile>[0]) {
  const { tileStyle, artworkStyle } = useGoalRulerTile(props);

  return (
    <Animated.View style={[styles.tile, tileStyle]}>
      <Animated.View style={artworkStyle}>
        <RulerTicks
          width={measurementRuler.tileSvgWidth}
          height={measurementRuler.tileHeight}
          color={colors.rulerTick}
          style={styles.tileArtwork}
        />
      </Animated.View>
    </Animated.View>
  );
}
