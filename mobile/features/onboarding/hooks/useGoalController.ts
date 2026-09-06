import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, type TextInput } from 'react-native';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { goalPreviewGrams, parseGoalInput } from '@/features/onboarding/model/goalWeight';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { formatWeight } from '@/shared/utils/weight';

export function useGoalController() {
  const { language, copy, draftWeightUnit, draftGoalWeightGrams, setDraftGoalWeightGrams } =
    useOnboardingDraft();
  const [text, setText] = useState(
    draftGoalWeightGrams === null ? '' : formatWeight(draftGoalWeightGrams, draftWeightUnit),
  );
  const [editing, setEditing] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const unitRef = useRef(draftWeightUnit);
  const dirty = useRef(false);
  const inputRef = useRef<TextInput>(null);
  const focused = useIsFocused();
  const { appActive } = useMotionPreferences();

  useEffect(() => {
    if (unitRef.current === draftWeightUnit) return;
    unitRef.current = draftWeightUnit;
    dirty.current = false;
    setText(
      draftGoalWeightGrams === null ? '' : formatWeight(draftGoalWeightGrams, draftWeightUnit),
    );
    setInvalid(false);
  }, [draftWeightUnit, draftGoalWeightGrams]);

  useEffect(() => {
    if (!focused || !appActive) {
      inputRef.current?.blur();
      setEditing(false);
    }
  }, [focused, appActive]);

  const changeText = (value: string) => {
    dirty.current = true;
    setText(value);
    setInvalid(false);
    const parsed = parseGoalInput(value, draftWeightUnit);
    if (parsed.kind === 'valid') setDraftGoalWeightGrams(parsed.grams);
    else if (parsed.kind === 'empty') setDraftGoalWeightGrams(null);
  };

  const finishInput = (refocus = true): boolean => {
    const parsed = parseGoalInput(text, draftWeightUnit);
    if (parsed.kind === 'invalid') {
      setInvalid(true);
      if (refocus) inputRef.current?.focus();
      return false;
    }
    if (dirty.current) {
      const grams = parsed.kind === 'valid' ? parsed.grams : null;
      setDraftGoalWeightGrams(grams);
      setText(grams === null ? '' : formatWeight(grams, draftWeightUnit));
      dirty.current = false;
    }
    setEditing(false);
    inputRef.current?.blur();
    Keyboard.dismiss();
    return true;
  };

  const skip = () => {
    dirty.current = false;
    setDraftGoalWeightGrams(null);
    setText('');
    setInvalid(false);
    setEditing(false);
    inputRef.current?.blur();
    Keyboard.dismiss();
  };

  return {
    language,
    copy,
    text,
    editing,
    inputRef,
    changeText,
    finishInput,
    skip,
    unit: copy.unit.symbols[draftWeightUnit],
    placeholder: editing ? '' : formatWeight(goalPreviewGrams, draftWeightUnit),
    error: invalid ? copy.goal.invalid : null,
    beginInput: () => {
      setEditing(true);
      inputRef.current?.focus();
    },
    endInput: () => setEditing(false),
  };
}
