import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.modalBackdrop,
  },
  closeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
  },
  closeLabel: {
    color: colors.brandText,
    fontSize: 14,
    lineHeight: 21,
  },
  controlPressed: {
    opacity: 0.64,
  },
  documentContent: {
    gap: 22,
    paddingBottom: 28,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  documentScroll: {
    flexShrink: 1,
  },
  effectiveDate: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
  handle: {
    backgroundColor: colors.divider,
    borderRadius: 2,
    height: 4,
    width: 38,
  },
  handleArea: {
    alignItems: 'center',
    height: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
  },
  modalRoot: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  section: {
    gap: 7,
  },
  sectionBody: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 21,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 23,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    maxHeight: '90%',
    minHeight: '62%',
    overflow: 'hidden',
    width: '100%',
  },
  tab: {
    alignItems: 'center',
    borderRadius: 11,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  tabLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  tabLabelSelected: {
    color: colors.brandText,
  },
  tabs: {
    backgroundColor: colors.switchOff,
    borderRadius: 14,
    flexDirection: 'row',
    marginBottom: 4,
    marginHorizontal: 24,
    marginTop: 12,
    padding: 3,
  },
  tabSelected: {
    backgroundColor: colors.controlSubtle,
  },
  title: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: 20,
    letterSpacing: -0.1,
    lineHeight: 28,
  },
});
