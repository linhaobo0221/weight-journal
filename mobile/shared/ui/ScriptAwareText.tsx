import { Text, type TextProps } from 'react-native';

import { dataFontFamilies, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';

import { unavailableNumericValueTextStyle } from './UnavailableNumericValue';

type AppFontWeight = keyof LocalizedFontFamilies;

type TypographyRun = {
  kind: 'data' | 'localized' | 'unavailable';
  start: number;
  text: string;
};

type ScriptAwareTextProps = Omit<TextProps, 'children'> & {
  children: string;
  fonts: LocalizedFontFamilies;
  standardizeUnavailableValue?: boolean;
  weight?: AppFontWeight;
};

const LATIN_NUMBER_OR_UNAVAILABLE_VALUE_PATTERN = /[\p{Script=Latin}\p{Number}—]/u;

function isDataConnector(character: string): boolean {
  const codePoint = character.codePointAt(0);

  return (
    /\s/u.test(character) ||
    (codePoint !== undefined && codePoint >= 0x21 && codePoint <= 0x2f) ||
    (codePoint !== undefined && codePoint >= 0x3a && codePoint <= 0x40) ||
    (codePoint !== undefined && codePoint >= 0x5b && codePoint <= 0x60) ||
    (codePoint !== undefined && codePoint >= 0x7b && codePoint <= 0x7e) ||
    character === '−' ||
    character === '–' ||
    character === '—'
  );
}

function splitTypographyRuns(value: string, standardizeUnavailableValue: boolean): TypographyRun[] {
  const characters = Array.from(value);
  const dataMask = characters.map((character) =>
    LATIN_NUMBER_OR_UNAVAILABLE_VALUE_PATTERN.test(character),
  );

  for (let index = 0; index < characters.length; index += 1) {
    if (!dataMask[index]) {
      continue;
    }

    let leftIndex = index - 1;
    while (leftIndex >= 0 && isDataConnector(characters[leftIndex])) {
      dataMask[leftIndex] = true;
      leftIndex -= 1;
    }

    let rightIndex = index + 1;
    while (rightIndex < characters.length && isDataConnector(characters[rightIndex])) {
      dataMask[rightIndex] = true;
      rightIndex += 1;
    }
  }

  const runs: TypographyRun[] = [];
  let runStart = 0;

  const getRunKind = (index: number): TypographyRun['kind'] =>
    standardizeUnavailableValue && characters[index] === UNAVAILABLE_NUMERIC_VALUE
      ? 'unavailable'
      : dataMask[index]
        ? 'data'
        : 'localized';

  while (runStart < characters.length) {
    const kind = getRunKind(runStart);
    let runEnd = runStart + 1;

    while (runEnd < characters.length && getRunKind(runEnd) === kind) {
      runEnd += 1;
    }

    runs.push({
      kind,
      start: runStart,
      text: characters.slice(runStart, runEnd).join(''),
    });
    runStart = runEnd;
  }

  return runs;
}

/** Renders locale scripts with Noto Sans and Latin/data runs with Inter. */
export function ScriptAwareText({
  children,
  fonts,
  standardizeUnavailableValue = false,
  style,
  weight = 'regular',
  ...textProps
}: ScriptAwareTextProps) {
  const runs = splitTypographyRuns(children, standardizeUnavailableValue);

  return (
    <Text {...textProps} style={[style, { fontFamily: fonts[weight] }]}>
      {runs.map((run) =>
        run.kind === 'unavailable' ? (
          <Text key={`${run.kind}-${run.start}`} style={unavailableNumericValueTextStyle}>
            {run.text}
          </Text>
        ) : run.kind === 'data' ? (
          <Text key={`${run.kind}-${run.start}`} style={{ fontFamily: dataFontFamilies[weight] }}>
            {run.text}
          </Text>
        ) : (
          run.text
        ),
      )}
    </Text>
  );
}
