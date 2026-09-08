/** Figma 105:971 / key 88:66; mandatory numeric-input primitive. */
export const numericKeypad = {
  keyHeight: 56,
  keyRadius: 16,
  rowGap: 8,
  columnGap: 9,
  fontSize: 26,
  lineHeight: 32,

  rows: [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'delete'],
  ],
} as const;

export type NumericKeyValue = (typeof numericKeypad.rows)[number][number];
