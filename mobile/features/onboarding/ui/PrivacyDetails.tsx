import { View } from 'react-native';
import DeviceArtwork from '@/assets/onboarding/privacy-device.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './PrivacyDetails.styles';

export function PrivacyDetails({
  language,
  copy,
}: {
  language: AppLanguage;
  copy: Translations['privacy'];
}) {
  return (
    <>
      <View style={styles.local}>
        <DeviceArtwork width={76} height={106} style={styles.device} accessible={false} />
        <View style={styles.localCopy}>
          <AppText language={language} weight="bold" style={styles.localTitle}>
            {copy.localTitle}
          </AppText>
          <AppText language={language} style={styles.localDescription}>
            {copy.localDescription}
          </AppText>
        </View>
      </View>
      <View style={styles.promises}>
        {(['account', 'cloud', 'backup'] as const).map((key, index) => (
          <View key={key} style={styles.promise}>
            <AppText language={language} style={styles.index}>
              {String(index + 1).padStart(2, '0')}
            </AppText>
            <View style={styles.promiseCopy}>
              <AppText language={language} weight="medium" style={styles.promiseTitle}>
                {copy[key].title}
              </AppText>
              <AppText language={language} style={styles.promiseBody}>
                {copy[key].body}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </>
  );
}
