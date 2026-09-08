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

/** 保留中日文字的语言语义，并将拉丁字符和数字明确分配给 Inter。 */
export function getFontRuns(text: string, language: AppLanguage): FontRun[] {
  const base = language === 'en' ? 'latin' : language;
  const runs: FontRun[] = [];
  let offset = 0;

  for (const character of text) {
    const previous = runs[runs.length - 1];

    let script: FontScript = base;

    // 空白沿用前一段字体；数字、拉丁字符和减号始终使用 Inter。
    if (/\s/u.test(character)) {
      script = previous?.script ?? base;
    } else if (/[\p{Script=Latin}\p{Number}\u0021-\u007e\u2014\u2212]/u.test(character)) {
      script = 'latin';
    }

    if (previous?.script === script) {
      previous.text += character;
    } else {
      runs.push({ start: offset, text: character, script });
    }

    offset += character.length;
  }

  return runs;
}
