import { View } from 'react-native';
import EmptyMonth from '@/assets/shared/empty-month.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './EmptyMonthState.styles';

type Props = {
  language: AppLanguage;
  title: string;
  description: string;
  actionLabel: string;
  disabled: boolean;
  onAction: () => void;
  testID?: string;
  actionTestID?: string;
};

export function EmptyMonthState({
  language,
  title,
  description,
  actionLabel,
  disabled,
  onAction,
  testID,
  actionTestID,
}: Props) {
  return (
    <View style={styles.content} testID={testID}>
      <View style={styles.card}>
        <View
          style={styles.illustration}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <EmptyMonth width="100%" height="100%" />
        </View>

        <View style={styles.titleSlot}>
          <AppText language={language} weight="medium" style={styles.title}>
            {title}
          </AppText>
        </View>

        <View style={styles.descriptionSlot}>
          <AppText language={language} style={styles.description}>
            {description}
          </AppText>
        </View>
      </View>

      <PrimaryButton
        language={language}
        label={actionLabel}
        disabled={disabled}
        onPress={onAction}
        testID={actionTestID}
      />
    </View>
  );
}
