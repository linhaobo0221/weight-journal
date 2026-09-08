import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { useRuler } from '@/features/onboarding/hooks/useRuler';
import {
  getGoalMaxTick,
  getGoalTick,
  goalMinTick,
  goalPreviewGrams,
  goalTickToGrams,
} from '@/features/onboarding/model/goalWeight';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** 只有明确的滑尺选择才修改克值草稿；单位变化仅派生预览。 */
export function useGoalController() {
  const { language, copy, draftWeightUnit, draftGoalWeightGrams, setDraftGoalWeightGrams } =
    useOnboardingDraft();

  const focused = useIsFocused();
  const { appActive, reduceMotion } = useMotionPreferences();

  const previousUnit = useRef(draftWeightUnit);

  const value = getGoalTick(draftGoalWeightGrams ?? goalPreviewGrams, draftWeightUnit);
  const maxTick = getGoalMaxTick(draftWeightUnit);

  const commitRuler = useCallback(
    (tick: number) => setDraftGoalWeightGrams(goalTickToGrams(tick, draftWeightUnit)),
    [draftWeightUnit, setDraftGoalWeightGrams],
  );

  const ruler = useRuler({
    initialValue: value,
    min: goalMinTick,
    max: maxTick,
    fractionDigits: 1,
    active: focused && appActive,
    reduceMotion,
    onCommit: commitRuler,
  });

  const { setValue } = ruler;

  const skip = useCallback(() => {
    setValue(getGoalTick(goalPreviewGrams, draftWeightUnit));
    setDraftGoalWeightGrams(null);
  }, [setValue, draftWeightUnit, setDraftGoalWeightGrams]);

  const adjustGoal = useCallback(
    (direction: 1 | -1) => {
      const tick = ruler.stop() + direction;

      setValue(tick);
      commitRuler(tick);
    },
    [ruler, setValue, commitRuler],
  );

  // 仅在单位改变时重定位；前次拖动的结束回调不能重置更新的手势。
  useEffect(() => {
    if (previousUnit.current === draftWeightUnit) {
      return;
    }

    previousUnit.current = draftWeightUnit;
    setValue(value);
  }, [draftWeightUnit, value, setValue]);

  return {
    language,
    copy,
    value,
    maxTick,
    ruler,
    skip,
    adjustGoal,
    unit: copy.unit.symbols[draftWeightUnit],
  };
}
