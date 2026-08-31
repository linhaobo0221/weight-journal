import { useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import { routes } from '@/shared/constants/routes';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import {
  formatWeightWithUnit,
  getEffectiveWeightUnit,
  getWeightUnitSymbol,
} from '@/shared/utils/weightUnits';

import { styles } from './SettingsPage.styles';

type SettingsRowProps = {
  accessibilityLabel?: string;
  fonts: LocalizedFontFamilies;
  label: string;
  onPress?: () => void;
  testID?: string;
  value: string;
};

function SettingsRow({
  accessibilityLabel,
  fonts,
  label,
  onPress,
  testID,
  value,
}: SettingsRowProps) {
  const contents = (
    <>
      <ScriptAwareText fonts={fonts} style={styles.settingLabel} weight="medium">
        {label}
      </ScriptAwareText>
      <View style={styles.settingValueGroup}>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.settingValue}>
          {value}
        </ScriptAwareText>
        <ChevronRightBrandIcon aria-hidden height={9} width={5} />
      </View>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel ?? `${label}, ${value}`}
        accessibilityRole="button"
        android_ripple={{ color: colors.controlSubtle }}
        onPress={onPress}
        style={({ pressed }) => [styles.settingRow, pressed && styles.settingRowPressed]}
        testID={testID}
      >
        {contents}
      </Pressable>
    );
  }

  return <View style={styles.settingRow}>{contents}</View>;
}

export default function SettingsPage() {
  const router = useRouter();
  const settingsQuery = useAppSettingsQuery();
  const { fonts, systemLanguageCode, t } = useAppTranslation();

  if (settingsQuery.error) {
    throw settingsQuery.error;
  }

  if (!settingsQuery.data) {
    return <AppDataLoadingView variant="tab" />;
  }

  const { targetWeight } = settingsQuery.data;
  const weightUnit = getEffectiveWeightUnit(settingsQuery.data.weightUnit, systemLanguageCode);
  const currentWeight = 61.8;
  const remainingWeight = Math.max(0, currentWeight - Number(targetWeight));
  const currentWeightText = formatWeightWithUnit(currentWeight, weightUnit);
  const targetWeightText = formatWeightWithUnit(targetWeight, weightUnit);
  const remainingWeightText = formatWeightWithUnit(remainingWeight, weightUnit);

  return (
    <AppTabScene>
      <ScrollView
        alwaysBounceVertical={false}
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        directionalLockEnabled
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <ScriptAwareText fonts={fonts} style={styles.title} weight="bold">
          {t('settings.title')}
        </ScriptAwareText>

        <Pressable
          accessibilityLabel={`${t('targetWeight.title')}, ${targetWeightText}, ${t('settings.edit')}`}
          accessibilityRole="button"
          android_ripple={{ color: colors.controlSubtle }}
          onPress={() => router.push(routes.targetWeight)}
          style={({ pressed }) => [styles.goalCard, pressed && styles.goalCardPressed]}
          testID="settings.target-weight.edit"
        >
          <View style={styles.goalHeader}>
            <ScriptAwareText fonts={fonts} style={styles.goalTitle} weight="medium">
              {t('targetWeight.title')}
            </ScriptAwareText>
            <View style={styles.editGroup}>
              <ScriptAwareText fonts={fonts} style={styles.editLabel}>
                {t('settings.edit')}
              </ScriptAwareText>
              <ChevronRightBrandIcon height={9} width={5} />
            </View>
          </View>
          <View style={styles.goalValues}>
            <ScriptAwareText fonts={fonts} style={styles.goalValue} weight="medium">
              {`${t('settings.currentWeight')} ${currentWeightText}`}
            </ScriptAwareText>
            <ScriptAwareText fonts={fonts} style={styles.goalValue} weight="medium">
              {`${t('settings.targetWeight')} ${targetWeightText}`}
            </ScriptAwareText>
          </View>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
          <View style={styles.goalFooter}>
            <ScriptAwareText fonts={fonts} style={styles.goalMeta}>
              {`${t('settings.completed')} 39%`}
            </ScriptAwareText>
            <ScriptAwareText fonts={fonts} style={styles.goalMeta}>
              {`${t('settings.remaining')} ${remainingWeightText}`}
            </ScriptAwareText>
          </View>
        </Pressable>

        <ScriptAwareText fonts={fonts} style={styles.sectionTitle} weight="bold">
          {t('settings.recordPreferences')}
        </ScriptAwareText>
        <View style={styles.settingsCard}>
          <SettingsRow
            fonts={fonts}
            label={t('settings.morningReminder')}
            onPress={() => router.push(routes.morningReminderTime)}
            testID="settings.morning-reminder-time.open"
            value={`${settingsQuery.data.morningReminderTime} · ${t(
              settingsQuery.data.morningReminderEnabled ? 'settings.enabled' : 'settings.disabled',
            )}`}
          />
          <View style={styles.divider} />
          <SettingsRow
            fonts={fonts}
            label={t('settings.eveningReminder')}
            onPress={() => router.push(routes.eveningReminderTime)}
            testID="settings.evening-reminder-time.open"
            value={`${settingsQuery.data.eveningReminderTime} · ${t(
              settingsQuery.data.eveningReminderEnabled ? 'settings.enabled' : 'settings.disabled',
            )}`}
          />
          <View style={styles.divider} />
          <SettingsRow
            fonts={fonts}
            label={t('settings.weightUnit')}
            onPress={() => router.push(routes.weightUnit)}
            testID="settings.weight-unit.open"
            value={getWeightUnitSymbol(weightUnit)}
          />
        </View>

        <View style={styles.privacyCard}>
          <ScriptAwareText fonts={fonts} style={styles.settingLabel} weight="medium">
            {t('settings.dataPrivacy')}
          </ScriptAwareText>
          <View style={styles.settingValueGroup}>
            <ScriptAwareText fonts={fonts} style={styles.privacyValue}>
              {t('settings.exportDelete')}
            </ScriptAwareText>
            <ChevronRightBrandIcon height={9} width={5} />
          </View>
        </View>

        <View style={styles.controlCard}>
          <ScriptAwareText fonts={fonts} style={styles.controlTitle} weight="medium">
            {t('settings.dataControlTitle')}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.controlBody}>
            {t('settings.dataControlBody')}
          </ScriptAwareText>
        </View>
      </ScrollView>
    </AppTabScene>
  );
}
