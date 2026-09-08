import { StyleSheet } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingTop: 20,
    paddingBottom: 21,
  },

  metric: { flex: 1, paddingHorizontal: 20, gap: 7 },

  label: { flexGrow: 1, fontSize: 13, lineHeight: 18, paddingVertical: 2, color: colors.muted },

  value: { fontSize: 28, lineHeight: 39, paddingVertical: 1.5, color: colors.ink },

  divider: {
    position: 'absolute',
    left: '50%',
    top: 24,
    bottom: 24,
    width: 1,
    backgroundColor: colors.line,
  },
});
