import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { getNoticeBodySlotStyle, styles } from './SettingsGoalNotice.styles';

type Props = {
  readonly language: AppLanguage;
  readonly title: string;
  readonly message: string;
};

/** 说明框按实际换行居中，三语与清除提示都使用同一个排版规则。 */
export function SettingsGoalNotice({ language, title, message }: Props) {
  const { fontScale } = useWindowDimensions();

  const [lineCount, setLineCount] = useState(1);

  return (
    <View style={styles.notice} testID="settings-goal-notice">
      <View style={styles.titleSlot}>
        <AppText language={language} weight="medium" style={styles.title}>
          {title}
        </AppText>
      </View>

      <View style={getNoticeBodySlotStyle({ fontScale, lineCount })}>
        <AppText
          language={language}
          style={styles.body}
          onTextLayout={(event) => setLineCount(event.nativeEvent.lines.length)}
          accessibilityLiveRegion="polite"
        >
          {message}
        </AppText>
      </View>
    </View>
  );
}
