import { Text, type TextProps } from 'react-native';

import { dataFontFamilies, type LocalizedFontFamilies } from '@/shared/constants/theme';

type AppFontWeight = keyof LocalizedFontFamilies;

type TypographyRun = {
  kind: 'data' | 'localized';
  start: number;
  text: string;
};

type ScriptAwareTextProps = Omit<TextProps, 'children'> & {
  children: string;
  fonts: LocalizedFontFamilies;
  weight?: AppFontWeight;
};

const LATIN_OR_NUMBER_PATTERN = /[\p{Script=Latin}\p{Number}]/u;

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

function splitTypographyRuns(value: string): TypographyRun[] {
  const characters = Array.from(value);
  const dataMask = characters.map((character) => LATIN_OR_NUMBER_PATTERN.test(character));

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

  while (runStart < characters.length) {
    const kind = dataMask[runStart] ? 'data' : 'localized';
    let runEnd = runStart + 1;

    while (runEnd < characters.length && dataMask[runEnd] === dataMask[runStart]) {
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
  style,
  weight = 'regular',
  ...textProps
}: ScriptAwareTextProps) {
  const runs = splitTypographyRuns(children);

  return (
    <Text {...textProps} style={[style, { fontFamily: fonts[weight] }]}>
      {runs.map((run) =>
        run.kind === 'data' ? (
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
