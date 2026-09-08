import { StyleSheet } from 'react-native';
import { styles as noticeStyles } from './BackupPasswordNotice.styles';

export const styles = StyleSheet.create({
  // 中文稿正文实际两行，正文之后的留白归入卡片内边距，不锁定文字框。
  card: { ...noticeStyles.card, paddingBottom: 43 },

  titleSlot: noticeStyles.titleSlot,

  title: noticeStyles.title,

  message: noticeStyles.message,
});
