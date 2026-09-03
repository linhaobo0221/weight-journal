import { StyleSheet } from 'react-native';

export const NUMERIC_KEYPAD_MAX_WIDTH = 345;

export const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    gap: 10,
    maxWidth: NUMERIC_KEYPAD_MAX_WIDTH,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    height: 63.5,
  },
});
