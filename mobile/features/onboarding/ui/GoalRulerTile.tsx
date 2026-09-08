import Animated from 'react-native-reanimated';
import RulerTicks from '@/assets/onboarding/ruler-ticks.svg';
import { measurementRuler } from '@/features/onboarding/constants/measurementRuler';
import { useGoalRulerTile } from '@/features/onboarding/hooks/useGoalRulerArtwork';
import { colors } from '@/shared/constants/designTokens';
import { styles } from './GoalRuler.styles';

/** A clipped source SVG tile; adjacent tiles never double the translucent boundary stroke. */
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
