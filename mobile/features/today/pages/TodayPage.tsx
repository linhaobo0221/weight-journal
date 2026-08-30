import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { styles } from './TodayPage.styles';

export default function TodayPage() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content} accessibilityRole="summary">
        <Text style={styles.title}>Weight Journal</Text>
        <Text style={styles.message}>工程骨架已就绪，正式界面将在设计确认后实现。</Text>
      </View>
    </SafeAreaView>
  );
}
