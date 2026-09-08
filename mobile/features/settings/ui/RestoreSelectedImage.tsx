import { Image, View } from 'react-native';
import { styles } from './RestoreSelectedImage.styles';

type Props = Readonly<{ uri: string; label: string; onError: () => void }>;

/** 预览原件本身；contain 只控制显示，不改写相册图片及其中的最低位数据。 */
export function RestoreSelectedImage({ uri, label, onError }: Props) {
  return (
    <View style={styles.card}>
      <Image
        source={{ uri }}
        resizeMode="contain"
        style={styles.image}
        accessibilityLabel={label}
        accessible
        onError={onError}
        testID="restore-selected-image"
      />
    </View>
  );
}
