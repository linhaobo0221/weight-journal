import Animated from 'react-native-reanimated';
import RulerTicks from '@/assets/shared/ruler-ticks.svg';
import { colors } from '@/shared/constants/designTokens';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import { useDecimalRulerTile } from '@/shared/hooks/useDecimalRulerArtwork';
import { styles } from './DecimalRuler.styles';

/** 裁剪原始 SVG 图块；相邻图块不重复绘制半透明边界线。 */
export function DecimalRulerTile(props: Parameters<typeof useDecimalRulerTile>[0]) {
  const { tileStyle, artworkStyle } = useDecimalRulerTile(props);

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
