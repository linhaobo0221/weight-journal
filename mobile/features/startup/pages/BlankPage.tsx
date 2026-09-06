import { StyleSheet, View } from 'react-native';

export default function BlankPage() {
  return <View style={styles.page} />;
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#FFFFFF',
    flex: 1,
  },
});
