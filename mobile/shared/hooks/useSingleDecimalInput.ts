import { useCallback, useState } from 'react';

const DEFAULT_MAX_CHARACTERS = 5;

type SingleDecimalInput = {
  displayValue: string;
  handleDecimalPress: () => void;
  handleDeletePress: () => void;
  handleDigitPress: (digit: string) => void;
};

/** Manages the one-decimal numeric format shared by weight-entry keypads. */
export function useSingleDecimalInput(
  initialValue: string,
  maxCharacters = DEFAULT_MAX_CHARACTERS,
): SingleDecimalInput {
  const [value, setValue] = useState(initialValue);

  const handleDigitPress = useCallback(
    (digit: string) => {
      setValue((currentValue) => {
        const [, decimalPart] = currentValue.split('.');

        if (decimalPart !== undefined && decimalPart.length >= 1) {
          return currentValue;
        }

        if (currentValue.length >= maxCharacters) {
          return currentValue;
        }

        if (currentValue === '0') {
          return digit;
        }

        return `${currentValue}${digit}`;
      });
    },
    [maxCharacters],
  );

  const handleDecimalPress = useCallback(() => {
    setValue((currentValue) => {
      if (currentValue.includes('.') || currentValue.length >= maxCharacters) {
        return currentValue;
      }

      return currentValue.length === 0 ? '0.' : `${currentValue}.`;
    });
  }, [maxCharacters]);

  const handleDeletePress = useCallback(() => {
    setValue((currentValue) => currentValue.slice(0, -1));
  }, []);

  return {
    displayValue: value || '0',
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
  };
}
