import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  calendarBody: {
    gap: 16,
    paddingHorizontal: 24,
  },
  calendarContent: {
    paddingBottom: 16,
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 76,
    paddingHorizontal: 20,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  gestureSurface: {
    flex: 1,
    overflow: 'hidden',
  },
  headerArea: {
    gap: 8,
    paddingBottom: 16,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  listBody: {
    paddingHorizontal: 24,
  },
  listContent: {
    paddingBottom: 24,
  },
  listRowContainer: {
    paddingHorizontal: 24,
  },
  listScrollView: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    backgroundColor: colors.background,
    flex: 1,
  },
  searchLabel: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  searchText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    lineHeight: 30,
    marginTop: 4,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  transitionContent: {
    flex: 1,
  },
});
