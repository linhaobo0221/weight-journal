import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const privacyBlurIntensity = 40;

export const styles = StyleSheet.create({
  container: { flex: 1 },

  content: { flex: 1 },

  overlay: { ...StyleSheet.absoluteFill },

  glass: { ...StyleSheet.absoluteFill, backgroundColor: colors.paper, opacity: 0.1 },
});
