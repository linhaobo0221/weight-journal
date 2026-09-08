import { useState } from 'react';
import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { getMessageSlotStyle, styles } from './PrivacyPrincipleRow.styles';

type Props = Readonly<{
  language: AppLanguage;
  index: string;
  title: string;
  message: string;
}>;

/** 正文沿文字槽顶边排版，多行和系统大字保持完整。 */
export function PrivacyPrincipleRow({ language, index, title, message }: Props) {
  const [messageHeight, setMessageHeight] = useState<number | null>(null);

  return (
    <View style={styles.row}>
      <View style={styles.indexSlot}>
        <AppText language={language} style={styles.index}>
          {index}
        </AppText>
      </View>

      <View style={styles.copy}>
        <View style={styles.titleSlot}>
          <AppText language={language} weight="bold" style={styles.title}>
            {title}
          </AppText>
        </View>

        <View style={getMessageSlotStyle(messageHeight)}>
          <AppText
            language={language}
            style={styles.message}
            onLayout={(event) => setMessageHeight(event.nativeEvent.layout.height)}
          >
            {message}
          </AppText>
        </View>
      </View>
    </View>
  );
}
