import type { HistoryView } from '@/features/history/ui/HistoryViewControl';
import {
  isHorizontalContentSwipeComplete,
  useHorizontalContentSwitch,
} from '@/shared/hooks/useHorizontalContentSwitch';

type UseHistoryViewSwipeOptions = {
  onChange: (view: HistoryView) => void;
  value: HistoryView;
};

export function getHistoryViewAfterSwipe(
  value: HistoryView,
  horizontalDistance: number,
  horizontalVelocity: number,
): HistoryView {
  if (!isHorizontalContentSwipeComplete(horizontalDistance, horizontalVelocity)) {
    return value;
  }

  return value === 'calendar' ? 'list' : 'calendar';
}

function getHistorySwitchDirection(nextView: HistoryView) {
  return nextView === 'list' ? 'left' : 'right';
}

/** Adds A12's approved horizontal swipe gesture to the shared segmented-content transition. */
export function useHistoryViewSwipe({ onChange, value }: UseHistoryViewSwipeOptions) {
  const { handleValueChange, isSwitching, panHandlers, shouldSuppressPress, translateX } =
    useHorizontalContentSwitch({
      getDirection: getHistorySwitchDirection,
      getValueAfterSwipe: getHistoryViewAfterSwipe,
      onChange,
      value,
    });

  return {
    handleViewChange: handleValueChange,
    isSwitching,
    panHandlers,
    shouldSuppressPress,
    translateX,
  };
}
