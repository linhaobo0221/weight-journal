import { useState } from 'react';
import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { getBodyAlignmentStyle, styles } from './InfoNotice.styles';

type Props = Readonly<{
  language: AppLanguage;
  title: string;
  body: string;
}>;

/** 信息说明共用自然排版；按实际文字高度实现设计稿中的垂直居中。 */
export function InfoNotice({ language, title, body }: Props) {
  const [bodyTextHeight, setBodyTextHeight] = useState<number | null>(null);

  return (
    <View style={styles.card}>
      <View style={styles.titleSlot}>
        <AppText language={language} weight="medium" style={styles.title}>
          {title}
        </AppText>
      </View>

      <View style={getBodyAlignmentStyle(bodyTextHeight)}>
        <AppText
          language={language}
          style={styles.body}
          onLayout={(event) => setBodyTextHeight(event.nativeEvent.layout.height)}
        >
          {body}
        </AppText>
      </View>
    </View>
  );
}
