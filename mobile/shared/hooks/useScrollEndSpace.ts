import { useCallback, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

/** Shrink only trailing whitespace when the real viewport is shorter than the design. */
export function useScrollEndSpace(preferredSpace: number, minimumSpace: number) {
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [bodyHeight, setBodyHeight] = useState<number | null>(null);

  const endSpace =
    viewportHeight === null || bodyHeight === null
      ? preferredSpace
      : Math.min(preferredSpace, Math.max(minimumSpace, Math.floor(viewportHeight - bodyHeight)));

  const onViewportLayout = useCallback((event: LayoutChangeEvent) => {
    setViewportHeight(event.nativeEvent.layout.height);
  }, []);

  const onBodyLayout = useCallback((event: LayoutChangeEvent) => {
    setBodyHeight(event.nativeEvent.layout.height);
  }, []);

  return { endSpace, onViewportLayout, onBodyLayout };
}
