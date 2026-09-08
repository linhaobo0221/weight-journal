import { describe, expect, it } from 'vitest';

import { getFontRuns } from './fontRuns';

describe('mandatory font segmentation', () => {
  it.each([
    [
      'zh-CN',
      '晨重 62.1 kg',

      [
        ['晨重 ', 'zh-CN'],
        ['62.1 kg', 'latin'],
      ],
    ],

    [
      'zh-CN',
      '今日已完成 2 / 2',

      [
        ['今日已完成 ', 'zh-CN'],
        ['2 / 2', 'latin'],
      ],
    ],

    [
      'ja',
      '今日 2 / 2 完了',

      [
        ['今日 ', 'ja'],
        ['2 / 2 ', 'latin'],
        ['完了', 'ja'],
      ],
    ],

    [
      'ja',
      '推定 BMI 21.5',

      [
        ['推定 ', 'ja'],
        ['BMI 21.5', 'latin'],
      ],
    ],

    [
      'ja',
      '2026/09/04（金）',

      [
        ['2026/09/04', 'latin'],
        ['（金）', 'ja'],
      ],
    ],

    [
      'ja',
      '1日2回、',

      [
        ['1', 'latin'],
        ['日', 'ja'],
        ['2', 'latin'],
        ['回、', 'ja'],
      ],
    ],

    ['en', 'Morning · 07:32', [['Morning · 07:32', 'latin']]],
    ['zh-CN', '简体中文', [['简体中文', 'zh-CN']]],
    ['ja', '日本語', [['日本語', 'ja']]],
    ['en', 'English', [['English', 'latin']]],
  ] as const)('maps %s text %s to the actual glyph language', (language, text, expected) => {
    const runs = getFontRuns(text, language);

    expect(runs.map((run) => [run.text, run.script])).toEqual(expected);
    expect(runs.map((run) => run.text).join('')).toBe(text);

    for (const run of runs) {
      expect(text.slice(run.start, run.start + run.text.length)).toBe(run.text);
    }
  });

  it('keeps line breaks and Unicode characters intact', () => {
    const text = '一天两次，\n把变化留给时间。';

    expect(
      getFontRuns(text, 'zh-CN')
        .map((run) => run.text)
        .join(''),
    ).toBe(text);

    expect(getFontRuns('', 'ja')).toEqual([]);
  });
});
