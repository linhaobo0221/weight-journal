import type { AppLanguage } from '@/shared/i18n/language';

export type FontWeight = 'regular' | 'medium' | 'bold';

export type FontScript = 'latin' | 'zh-CN' | 'ja';

export const fontFamilies: Record<FontScript, Record<FontWeight, string>> = {
  latin: { regular: 'Inter_400Regular', medium: 'Inter_500Medium', bold: 'Inter_700Bold' },

  'zh-CN': {
    regular: 'NotoSansSC_400Regular',
    medium: 'NotoSansSC_500Medium',
    bold: 'NotoSansSC_700Bold',
  },

  ja: {
    regular: 'NotoSansJP_400Regular',
    medium: 'NotoSansJP_500Medium',
    bold: 'NotoSansJP_700Bold',
  },
};

type FontRun = { start: number; text: string; script: FontScript };

/** Keep CJK language semantics while explicitly assigning Latin/numeric runs to Inter. */
export function getFontRuns(text: string, language: AppLanguage): FontRun[] {
  const base = language === 'en' ? 'latin' : language;
  const runs: FontRun[] = [];
  let offset = 0;

  for (const character of text) {
    const previous = runs[runs.length - 1];

    const script = /\s/u.test(character)
      ? (previous?.script ?? base)
      : /[\p{Script=Latin}\p{Number}\u0021-\u007e\u2212]/u.test(character)
        ? 'latin'
        : base;

    if (previous?.script === script) {
      previous.text += character;
    } else {
      runs.push({ start: offset, text: character, script });
    }

    offset += character.length;
  }

  return runs;
}
