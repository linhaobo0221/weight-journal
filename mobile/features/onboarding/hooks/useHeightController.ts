import { useIsFocused } from 'expo-router';
import { useCallback, useState } from 'react';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { useRuler } from '@/features/onboarding/hooks/useRuler';
import { clampHeight, heightRange } from '@/features/onboarding/model/height';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** Keeps the ruler preview separate from an explicitly selected height in the draft. */
export function useHeightController() {
  const { language, copy, draftHeightCm, setDraftHeightCm } = useOnboardingDraft();
  const focused = useIsFocused();
  const { reduceMotion, appActive } = useMotionPreferences();

  const [rulerValue, setRulerValue] = useState(draftHeightCm ?? heightRange.initial);

  const commitRuler = useCallback(
    (cm: number) => {
      setDraftHeightCm(cm);
      setRulerValue(cm);
    },
    [setDraftHeightCm],
  );

  const ruler = useRuler({
    initialValue: draftHeightCm ?? heightRange.initial,
    min: heightRange.min,
    max: heightRange.max,
    fractionDigits: 0,
    active: focused && appActive,
    reduceMotion,
    onCommit: commitRuler,
  });

  const skip = useCallback(() => {
    ruler.setValue(heightRange.initial);
    setRulerValue(heightRange.initial);
    setDraftHeightCm(null);
  }, [ruler, setDraftHeightCm]);

  const adjustHeight = useCallback(
    (direction: 1 | -1) => {
      const cm = clampHeight(ruler.stop() + direction * heightRange.step);

      ruler.setValue(cm);
      commitRuler(cm);
    },
    [ruler, commitRuler],
  );

  return {
    language,
    copy,
    value: rulerValue,
    ruler,
    adjustHeight,
    skip,
  };
}
