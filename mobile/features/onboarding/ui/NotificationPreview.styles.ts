import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  preview: {
    backgroundColor: colors.night,
    borderRadius: radii.horizon,
    paddingHorizontal: spacing.regular,
    paddingTop: 18,
    paddingBottom: 38,
  },

  labelBox: {
    height: 22,
    marginHorizontal: 4,
    justifyContent: 'center',
  },

  label: { ...typography.progress, color: colors.nightMuted },

  cards: { gap: spacing.regular, marginTop: 17 },

  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    paddingHorizontal: spacing.medium,
    paddingTop: 12,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  badge: {
    width: 32,
    height: 32,
    marginTop: 2,
    borderRadius: 10,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },

  icon: { display: 'flex', width: 20, height: 20 },

  content: { flex: 1 },

  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.small,
  },

  appNameBox: { width: 150, flexShrink: 1, height: 22, justifyContent: 'center' },

  appName: { ...typography.progress, color: colors.muted },

  timeBox: { width: 66, height: 22, justifyContent: 'center' },

  time: { fontSize: 11, lineHeight: 15, color: colors.muted, textAlign: 'right' },

  titleBox: { marginTop: 2, paddingVertical: 3, justifyContent: 'center' },

  title: { fontSize: 15, lineHeight: 21, color: colors.ink },

  bodyBox: { marginTop: 5, paddingVertical: 2.5, justifyContent: 'center' },

  body: { ...typography.progress, color: colors.muted },

  disabled: { opacity: 0.55 },

  disabledLabel: { ...typography.progress, color: colors.muted, marginTop: spacing.small },
});
