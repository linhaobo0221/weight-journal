import { View } from 'react-native';
import type { useTimeWheel } from '@/shared/hooks/useTimeWheel';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { getWheelLayout, styles } from './TimeWheel.styles';
import { TimeWheelColumn } from './TimeWheelColumn';

type Props = {
  hour: ReturnType<typeof useTimeWheel>;
  minute: ReturnType<typeof useTimeWheel>;
  tone: 'warm' | 'cool';
  language: AppLanguage;
  labels: Readonly<{ hour: string; minute: string; hint: string }>;
  scale: number;
  reduceMotion: boolean;
};

/** 两列时间选择器只接收展示文案和中立配色，保存由消费者负责。 */
export function TimeWheel({ hour, minute, tone, language, labels, scale, reduceMotion }: Props) {
  const layout = getWheelLayout(scale);

  return (
    <View style={[styles.card, layout.card]} testID="reminder-time-wheel">
      <View
        style={[styles.labels, layout.labels]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.label}>
          {labels.hour}
        </AppText>

        <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.label}>
          {labels.minute}
        </AppText>
      </View>

      <View style={[styles.viewport, layout.viewport]}>
        <View
          pointerEvents="none"
          style={[styles.selection, layout.selection, tone === 'cool' && styles.eveningSelection]}
        />

        <TimeWheelColumn
          wheel={hour}
          label={labels.hour}
          hint={labels.hint}
          language={language}
          scale={scale}
          reduceMotion={reduceMotion}
          testID="reminder-time-hour"
        />

        <TimeWheelColumn
          wheel={minute}
          label={labels.minute}
          hint={labels.hint}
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
