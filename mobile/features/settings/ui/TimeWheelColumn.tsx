import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  type AccessibilityActionEvent,
  Animated,
  type FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  View,
} from 'react-native';

import { styles, TIME_WHEEL_ITEM_HEIGHT } from './TimeWheelColumn.styles';

const WHEEL_CYCLE_COUNT = 7;
const MIDDLE_CYCLE_INDEX = Math.floor(WHEEL_CYCLE_COUNT / 2);
const SETTLE_AFTER_DRAG_DELAY_MS = 64;
const UNSELECTED_ITEM_SCALE = 20 / 28;
const ACCESSIBILITY_ACTIONS = [{ name: 'increment' as const }, { name: 'decrement' as const }];

type WheelItem = {
  id: string;
  label: string;
};

type TimeWheelColumnProps = {
  accessibilityLabel: string;
  count: number;
  onChange: (value: number) => void;
  reduceMotionEnabled: boolean;
  testID: string;
  value: number;
};

type TimeWheelItemProps = {
  index: number;
  item: WheelItem;
  reduceMotionEnabled: boolean;
  scrollY: Animated.Value;
};

function positiveModulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

function createWheelItems(count: number): readonly WheelItem[] {
  return Array.from({ length: count * WHEEL_CYCLE_COUNT }, (_, index) => {
    const value = index % count;

    return {
      id: `${index}-${value}`,
      label: String(value).padStart(2, '0'),
    };
  });
}

function getWheelItemKey(item: WheelItem): string {
  return item.id;
}

function getWheelItemLayout(_: ArrayLike<WheelItem> | null | undefined, index: number) {
  return {
    index,
    length: TIME_WHEEL_ITEM_HEIGHT,
    offset: TIME_WHEEL_ITEM_HEIGHT * index,
  };
}

function TimeWheelItem({ index, item, reduceMotionEnabled, scrollY }: TimeWheelItemProps) {
  const centerOffset = index * TIME_WHEEL_ITEM_HEIGHT;
  const inputRange = [
    centerOffset - TIME_WHEEL_ITEM_HEIGHT * 2,
    centerOffset - TIME_WHEEL_ITEM_HEIGHT,
    centerOffset,
    centerOffset + TIME_WHEEL_ITEM_HEIGHT,
    centerOffset + TIME_WHEEL_ITEM_HEIGHT * 2,
  ];
  const opacity = scrollY.interpolate({
    extrapolate: 'clamp',
    inputRange,
    outputRange: [0.3, 0.6, 1, 0.6, 0.3],
  });
  const scale = scrollY.interpolate({
    extrapolate: 'clamp',
    inputRange,
    outputRange: [
      UNSELECTED_ITEM_SCALE,
      UNSELECTED_ITEM_SCALE,
      1,
      UNSELECTED_ITEM_SCALE,
      UNSELECTED_ITEM_SCALE,
    ],
  });
  const rotateX = scrollY.interpolate({
    extrapolate: 'clamp',
    inputRange,
    outputRange: ['48deg', '24deg', '0deg', '-24deg', '-48deg'],
  });

  return (
    <View style={styles.item}>
      <Animated.Text
        style={[
          styles.itemLabel,
          {
            opacity,
            transform: [{ scale }],
          },
          !reduceMotionEnabled && {
            transform: [{ perspective: 600 }, { rotateX }, { scale }],
          },
        ]}
      >
        {item.label}
      </Animated.Text>
    </View>
  );
}

export function TimeWheelColumn({
  accessibilityLabel,
  count,
  onChange,
  reduceMotionEnabled,
  testID,
  value,
}: TimeWheelColumnProps) {
  const items = useMemo(() => createWheelItems(count), [count]);
  const initialIndexRef = useRef(MIDDLE_CYCLE_INDEX * count + value);
  const listRef = useRef<FlatList<WheelItem> | null>(null);
  const scrollY = useRef(
    new Animated.Value(initialIndexRef.current * TIME_WHEEL_ITEM_HEIGHT),
  ).current;
  const momentumActiveRef = useRef(false);
  const currentIndexRef = useRef(initialIndexRef.current);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const valueRef = useRef(value);

  const clearSettleTimer = useCallback(() => {
    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  const settleAtOffset = useCallback(
    (offsetY: number) => {
      const index = Math.round(offsetY / TIME_WHEEL_ITEM_HEIGHT);
      const nextValue = positiveModulo(index, count);
      const centeredIndex = MIDDLE_CYCLE_INDEX * count + nextValue;
      const centeredOffset = centeredIndex * TIME_WHEEL_ITEM_HEIGHT;
      currentIndexRef.current = index;

      if (nextValue !== valueRef.current) {
        valueRef.current = nextValue;
        onChange(nextValue);
      }

      if (index !== centeredIndex) {
        currentIndexRef.current = centeredIndex;
        scrollY.setValue(centeredOffset);
        listRef.current?.scrollToOffset({ animated: false, offset: centeredOffset });
      }
    },
    [count, onChange, scrollY],
  );

  const handleMomentumScrollBegin = useCallback(() => {
    momentumActiveRef.current = true;
    clearSettleTimer();
  }, [clearSettleTimer]);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      momentumActiveRef.current = false;
      clearSettleTimer();
      settleAtOffset(event.nativeEvent.contentOffset.y);
    },
    [clearSettleTimer, settleAtOffset],
  );

  const handleScrollEndDrag = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetY = event.nativeEvent.contentOffset.y;
      clearSettleTimer();
      settleTimerRef.current = setTimeout(() => {
        settleTimerRef.current = null;

        if (!momentumActiveRef.current) {
          settleAtOffset(offsetY);
        }
      }, SETTLE_AFTER_DRAG_DELAY_MS);
    },
    [clearSettleTimer, settleAtOffset],
  );

  const scrollToValue = useCallback(
    (nextValue: number) => {
      const currentIndex = currentIndexRef.current;
      const currentCycle = Math.floor(currentIndex / count);
      const candidateIndices = [currentCycle - 1, currentCycle, currentCycle + 1]
        .map((cycle) => cycle * count + nextValue)
        .filter((index) => index >= 0 && index < items.length);
      const nextIndex = candidateIndices.reduce((nearestIndex, candidateIndex) =>
        Math.abs(candidateIndex - currentIndex) < Math.abs(nearestIndex - currentIndex)
          ? candidateIndex
          : nearestIndex,
      );
      const offset = nextIndex * TIME_WHEEL_ITEM_HEIGHT;
      currentIndexRef.current = nextIndex;
      valueRef.current = nextValue;
      onChange(nextValue);
      listRef.current?.scrollToOffset({ animated: !reduceMotionEnabled, offset });

      if (reduceMotionEnabled) {
        scrollY.setValue(offset);
      }
    },
    [count, items.length, onChange, reduceMotionEnabled, scrollY],
  );

  const handleAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      if (event.nativeEvent.actionName === 'increment') {
        scrollToValue(positiveModulo(valueRef.current + 1, count));
      } else if (event.nativeEvent.actionName === 'decrement') {
        scrollToValue(positiveModulo(valueRef.current - 1, count));
      }
    },
    [count, scrollToValue],
  );

  useEffect(() => clearSettleTimer, [clearSettleTimer]);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const handleScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: true,
      }),
    [scrollY],
  );

  const renderItem = useCallback(
    ({ index, item }: { index: number; item: WheelItem }) => (
      <TimeWheelItem
        index={index}
        item={item}
        reduceMotionEnabled={reduceMotionEnabled}
        scrollY={scrollY}
      />
    ),
    [reduceMotionEnabled, scrollY],
  );

  return (
    <View
      accessibilityActions={ACCESSIBILITY_ACTIONS}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="adjustable"
      accessibilityValue={{
        max: count - 1,
        min: 0,
        now: value,
        text: String(value).padStart(2, '0'),
      }}
      accessible
      onAccessibilityAction={handleAccessibilityAction}
      style={styles.column}
      testID={testID}
    >
      <Animated.FlatList<WheelItem>
        accessibilityElementsHidden
        alwaysBounceVertical={false}
        bounces={false}
        contentContainerStyle={styles.columnContent}
        data={items}
        decelerationRate="fast"
        getItemLayout={getWheelItemLayout}
        importantForAccessibility="no-hide-descendants"
        initialScrollIndex={initialIndexRef.current}
        keyExtractor={getWheelItemKey}
        onMomentumScrollBegin={handleMomentumScrollBegin}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScroll={handleScroll}
        onScrollEndDrag={handleScrollEndDrag}
        overScrollMode="never"
        ref={listRef}
        removeClippedSubviews={false}
        renderItem={renderItem}
        scrollEventThrottle={16}
        scrollsToTop={false}
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        snapToInterval={TIME_WHEEL_ITEM_HEIGHT}
        style={styles.column}
      />
    </View>
  );
}
