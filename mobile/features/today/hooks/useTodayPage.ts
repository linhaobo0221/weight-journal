import { useCallback } from 'react';

import type { AppLocale } from '@/shared/constants/translations';

import { formatTodayDate } from '../utils/formatTodayDate';

export function useTodayPage(locale: AppLocale) {
  const dateLabel = formatTodayDate(new Date(), locale);

  const handleMorningWeightPress = useCallback(() => {
    // 体重录入流程会在对应 Figma 画面实现时接入。
  }, []);

  return {
    dateLabel,
    handleMorningWeightPress,
  };
}
