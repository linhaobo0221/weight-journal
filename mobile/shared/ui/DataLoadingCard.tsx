import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { styles } from './DataLoadingCard.styles';
import { DataLoadingMessage } from './DataLoadingMessage';

export function DataLoadingCard({ testID, ...message }: ComponentProps<typeof DataLoadingMessage>) {
  return (
    <View style={styles.card} testID={testID}>
      <DataLoadingMessage {...message} />
    </View>
  );
}
