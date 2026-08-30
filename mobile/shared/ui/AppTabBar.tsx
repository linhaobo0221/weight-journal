import { type FunctionComponent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SvgProps } from 'react-native-svg';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';

import { styles } from './AppTabBar.styles';

const BAR_HORIZONTAL_MARGIN = 16;
const BAR_MAX_WIDTH = 361;
const BAR_NON_CONTENT_WIDTH = 18;
const FIRST_ITEM_X = 9;
const ITEM_MAX_WIDTH = 82;
const TAB_STATE_FADE_DURATION_MS = 180;

export type AppTabBarItem = {
  activeIcon: FunctionComponent<SvgProps>;
  inactiveIcon: FunctionComponent<SvgProps>;
  key: string;
  label: string;
  onLongPress: () => void;
  onPress: () => boolean;
  selected: boolean;
  testID: string;
};

type AppTabBarProps = {
  fonts: LocalizedFontFamilies;
  items: readonly AppTabBarItem[];
};

type AppTabBarButtonProps = {
  activeProgress: Animated.Value;
  fonts: LocalizedFontFamilies;
  item: AppTabBarItem;
  onPress: () => void;
};

function AppTabBarButton({ activeProgress, fonts, item, onPress }: AppTabBarButtonProps) {
  const inactiveOpacity = useMemo(
    () =>
      activeProgress.interpolate({
        extrapolate: 'clamp',
        inputRange: [0, 1],
        outputRange: [1, 0],
      }),
    [activeProgress],
  );

  const ActiveIcon = item.activeIcon;
  const InactiveIcon = item.inactiveIcon;

  return (
    <Pressable
      accessibilityLabel={item.label}
      accessibilityRole="tab"
      accessibilityState={{ selected: item.selected }}
      onLongPress={item.onLongPress}
      onPress={onPress}
      style={styles.item}
      testID={item.testID}
    >
      <View pointerEvents="none" style={styles.iconContainer}>
        <Animated.View
          style={[styles.iconLayer, styles.inactiveIconLayer, { opacity: inactiveOpacity }]}
        >
          <InactiveIcon height={22} width={22} />
        </Animated.View>
        <Animated.View style={[styles.iconLayer, { opacity: activeProgress }]}>
          <ActiveIcon height={22} width={22} />
        </Animated.View>
      </View>

      <View pointerEvents="none" style={styles.labelContainer}>
        <Animated.Text
          numberOfLines={1}
          style={[
            styles.label,
            styles.labelDefault,
            { fontFamily: fonts.regular, opacity: inactiveOpacity },
          ]}
        >
          {item.label}
        </Animated.Text>
        <Animated.Text
          numberOfLines={1}
          style={[
            styles.label,
            styles.labelSelected,
            { fontFamily: fonts.medium, opacity: activeProgress },
          ]}
        >
          {item.label}
        </Animated.Text>
      </View>
    </Pressable>
  );
}

export function AppTabBar({ fonts, items }: AppTabBarProps) {
  const insets = useSafeAreaInsets();
  const reduceMotionEnabled = useReduceMotionEnabled();
  const { width: windowWidth } = useWindowDimensions();
  const selectedIndex = Math.max(
    items.findIndex((item) => item.selected),
    0,
  );
  const selectionProgress = useRef(new Animated.Value(selectedIndex)).current;
  const [activeProgresses] = useState(() =>
    items.map((item) => new Animated.Value(item.selected ? 1 : 0)),
  );
  const animationRef = useRef<ReturnType<typeof Animated.parallel> | null>(null);
  const targetIndexRef = useRef(selectedIndex);

  const itemMetrics = useMemo(() => {
    const barWidth = Math.min(Math.max(windowWidth - BAR_HORIZONTAL_MARGIN * 2, 0), BAR_MAX_WIDTH);
    const contentWidth = Math.max(barWidth - BAR_NON_CONTENT_WIDTH, 0);
    const itemWidth = Math.min(contentWidth / Math.max(items.length, 1), ITEM_MAX_WIDTH);
    const remainingSpace = Math.max(contentWidth - itemWidth * items.length, 0);
    const itemGap = items.length > 1 ? remainingSpace / (items.length - 1) : 0;
    const positions = Array.from(
      { length: items.length },
      (_, index) => FIRST_ITEM_X + index * (itemWidth + itemGap),
    );

    return { itemWidth, positions };
  }, [items.length, windowWidth]);

  const indicatorTranslateX = useMemo(() => {
    if (itemMetrics.positions.length < 2) {
      return 0;
    }

    return selectionProgress.interpolate({
      extrapolate: 'clamp',
      inputRange: itemMetrics.positions.map((_, index) => index),
      outputRange: itemMetrics.positions,
    });
  }, [itemMetrics.positions, selectionProgress]);

  const animateSelection = useCallback(
    (index: number, force = false) => {
      if (!force && targetIndexRef.current === index) {
        return;
      }

      targetIndexRef.current = index;
      animationRef.current?.stop();

      if (reduceMotionEnabled) {
        selectionProgress.setValue(index);
        activeProgresses.forEach((progress, progressIndex) => {
          progress.setValue(progressIndex === index ? 1 : 0);
        });
        animationRef.current = null;
        return;
      }

      const positionAnimation = Animated.spring(selectionProgress, {
        damping: 28,
        isInteraction: false,
        mass: 0.8,
        overshootClamping: true,
        stiffness: 250,
        toValue: index,
        useNativeDriver: true,
      });
      const stateAnimations = activeProgresses.map((progress, progressIndex) =>
        Animated.timing(progress, {
          duration: TAB_STATE_FADE_DURATION_MS,
          easing: Easing.out(Easing.cubic),
          isInteraction: false,
          toValue: progressIndex === index ? 1 : 0,
          useNativeDriver: true,
        }),
      );
      const animation = Animated.parallel([positionAnimation, ...stateAnimations], {
        stopTogether: false,
      });

      animationRef.current = animation;
      animation.start(({ finished }) => {
        if (finished && animationRef.current === animation) {
          animationRef.current = null;
        }
      });
    },
    [activeProgresses, reduceMotionEnabled, selectionProgress],
  );

  useEffect(() => {
    if (reduceMotionEnabled) {
      animateSelection(selectedIndex, true);
      return;
    }

    if (targetIndexRef.current !== selectedIndex) {
      animateSelection(selectedIndex);
    }
  }, [animateSelection, reduceMotionEnabled, selectedIndex]);

  useEffect(
    () => () => {
      animationRef.current?.stop();
    },
    [],
  );

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <View style={styles.barFrame}>
        <View pointerEvents="none" style={styles.shadowLayer} />
        <View accessibilityRole="tablist" style={styles.bar}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.selectionIndicator,
              { transform: [{ translateX: indicatorTranslateX }], width: itemMetrics.itemWidth },
            ]}
          />
          {items.map((item, index) => (
            <AppTabBarButton
              activeProgress={activeProgresses[index]}
              fonts={fonts}
              item={item}
              key={item.key}
              onPress={() => {
                animateSelection(index);

                if (!item.onPress()) {
                  animateSelection(selectedIndex, true);
                }
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
