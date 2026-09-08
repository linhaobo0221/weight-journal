import { View } from 'react-native';
import type { useTimeWheel } from '@/features/onboarding/hooks/useTimeWheel';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { getWheelLayout, styles } from './TimeWheel.styles';
import { TimeWheelColumn } from './TimeWheelColumn';

type Props = {
  hour: ReturnType<typeof useTimeWheel>;
  minute: ReturnType<typeof useTimeWheel>;
  tone: 'morning' | 'evening';
  language: AppLanguage;
  copy: Translations['reminderTime'];
  scale: number;
  reduceMotion: boolean;
};

/** 晨晚提醒复用同一个双列时间选择器。 */
export function TimeWheel({ hour, minute, tone, language, copy, scale, reduceMotion }: Props) {
  const layout = getWheelLayout(scale);

  return (
    <View style={[styles.card, layout.card]} testID="reminder-time-wheel">
      <View
        style={[styles.labels, layout.labels]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.label}>
          {copy.hour}
        </AppText>

        <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.label}>
          {copy.minute}
        </AppText>
      </View>

      <View style={[styles.viewport, layout.viewport]}>
        <View
          pointerEvents="none"
          style={[
            styles.selection,
            layout.selection,
            tone === 'evening' && styles.eveningSelection,
          ]}
        />

        <TimeWheelColumn
          wheel={hour}
          label={copy.hour}
          hint={copy.wheelHint}
          language={language}
          scale={scale}
          reduceMotion={reduceMotion}
          testID="reminder-time-hour"
        />

        <TimeWheelColumn
          wheel={minute}
          label={copy.minute}
          hint={copy.wheelHint}
          language={language}
          scale={scale}
          reduceMotion={reduceMotion}
          testID="reminder-time-minute"
        />

        <View pointerEvents="none" style={[styles.colon, layout.colon]}>
          <AppText
            language={language}
            accessible={false}
            allowFontScaling={false}
            style={[styles.colonText, layout.colonText]}
          >
            :
          </AppText>
        </View>
      </View>
    </View>
  );
}
