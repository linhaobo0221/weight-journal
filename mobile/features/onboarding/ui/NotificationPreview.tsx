import { View } from 'react-native';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { SettingsDraft } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { formatLocalTime } from '@/shared/utils/localTime';
import { styles } from './NotificationPreview.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['notification'];
  reminders: SettingsDraft['reminders'];
};

export function NotificationPreview({ language, copy, reminders }: Props) {
  return (
    <View style={styles.preview}>
      <View style={styles.labelBox}>
        <AppText language={language} style={styles.label}>
          {copy.preview}
        </AppText>
      </View>

      <View style={styles.cards}>
        {(['morning', 'evening'] as const).map((period) => {
          const Icon = period === 'morning' ? SunIcon : MoonIcon;

          return (
            <View key={period} style={[styles.card, !reminders[period].enabled && styles.disabled]}>
              <View style={styles.badge}>
                <Icon width={20} height={20} style={styles.icon} accessible={false} />
              </View>

              <View style={styles.content}>
                <View style={styles.heading}>
                  <View style={styles.appNameBox}>
                    <AppText language={language} weight="medium" style={styles.appName}>
                      {copy.appName}
                    </AppText>
                  </View>

                  <View style={styles.timeBox}>
                    <AppText language={language} style={styles.time}>
                      {formatLocalTime(reminders[period].minuteOfDay)}
                    </AppText>
                  </View>
                </View>

                <View style={styles.titleBox}>
                  <AppText language={language} weight="medium" style={styles.title}>
                    {copy[period].title}
                  </AppText>
                </View>

                <View style={styles.bodyBox}>
                  <AppText language={language} style={styles.body}>
                    {copy[period].body}
                  </AppText>
                </View>

                {!reminders[period].enabled && (
                  <AppText language={language} style={styles.disabledLabel}>
                    {copy.disabled}
                  </AppText>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
