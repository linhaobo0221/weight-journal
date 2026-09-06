import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, type TextInput } from 'react-native';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { useHeightRuler } from '@/features/onboarding/hooks/useHeightRuler';
import { heightRange, parseHeightInput } from '@/features/onboarding/model/height';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** Owns manual input, validation and the boundary between a ruler preview and the draft. */
export function useHeightController() {
  const { language, copy, draftHeightCm, setDraftHeightCm } = useOnboardingDraft();
  const focused = useIsFocused();
  const { reduceMotion, appActive } = useMotionPreferences();
  const inputRef = useRef<TextInput>(null);
  const editingRef = useRef(false);
  const [text, setText] = useState(String(draftHeightCm ?? heightRange.initial));
  const [rulerValue, setRulerValue] = useState(draftHeightCm ?? heightRange.initial);
  const [editing, setEditing] = useState(false);
  const [invalid, setInvalid] = useState(false);

  const commitRuler = useCallback(
    (cm: number) => {
      setDraftHeightCm(cm);
      setRulerValue(cm);
      setText(String(cm));
      setInvalid(false);
    },
    [setDraftHeightCm],
  );

  const beginRuler = useCallback((cm: number) => {
    editingRef.current = false;
    setEditing(false);
    setInvalid(false);
    setText(String(cm));
    setRulerValue(cm);
    inputRef.current?.blur();
    Keyboard.dismiss();
  }, []);

  const ruler = useHeightRuler({
    initialValue: draftHeightCm ?? heightRange.initial,
    active: focused && appActive,
    reduceMotion,
    onGestureStart: beginRuler,
    onCommit: commitRuler,
  });

  const beginInput = () => {
    if (editingRef.current) return;
    const cm = ruler.stop();
    if (!invalid && text !== '') setText(String(cm));
    editingRef.current = true;
    setEditing(true);
  };

  const changeText = (nextText: string) => {
    setText(nextText);
    setInvalid(false);
    const parsed = parseHeightInput(nextText);
    if (parsed.kind === 'valid') {
      ruler.setValue(parsed.cm);
      setRulerValue(parsed.cm);
      setDraftHeightCm(parsed.cm);
    } else if (parsed.kind === 'empty') {
      setDraftHeightCm(null);
    }
  };

  const finishInput = (refocusOnError = true) => {
    if (!editingRef.current) return !invalid;
    const parsed = parseHeightInput(text);
    if (parsed.kind === 'invalid') {
      setInvalid(true);
      if (refocusOnError) {
        inputRef.current?.focus();
        return false;
      }
    } else if (parsed.kind === 'valid') {
      ruler.setValue(parsed.cm);
      setRulerValue(parsed.cm);
      setDraftHeightCm(parsed.cm);
      setText(String(parsed.cm));
    } else {
      setDraftHeightCm(null);
      setText('');
    }
    editingRef.current = false;
    setEditing(false);
    inputRef.current?.blur();
    Keyboard.dismiss();
    return parsed.kind !== 'invalid';
  };

  const prepareContinue = () => {
    if (!finishInput()) return false;
    ruler.stop();
    return true;
  };

  const skip = () => {
    editingRef.current = false;
    ruler.setValue(heightRange.initial);
    setRulerValue(heightRange.initial);
    setDraftHeightCm(null);
    setText('');
    setInvalid(false);
    setEditing(false);
    inputRef.current?.blur();
    Keyboard.dismiss();
  };

  const adjustHeight = (direction: 1 | -1) => {
    const cm = Math.min(
      heightRange.max,
      Math.max(heightRange.min, ruler.stop() + direction * heightRange.step),
    );
    beginRuler(cm);
    ruler.setValue(cm);
    commitRuler(cm);
  };

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (!focused || !appActive) {
      editingRef.current = false;
      inputRef.current?.blur();
      setEditing(false);
      Keyboard.dismiss();
    }
  }, [focused, appActive]);

  const error = invalid
    ? copy.height.rangeError
        .replace('{min}', String(heightRange.min))
        .replace('{max}', String(heightRange.max))
    : null;

  return {
    language,
    copy,
    inputRef,
    text,
    editing,
    error,
    showInput: editing || invalid || text === '',
    value: rulerValue,
    ruler,
    beginInput,
    changeText,
    finishInput,
    adjustHeight,
    prepareContinue,
    skip,
  };
}
