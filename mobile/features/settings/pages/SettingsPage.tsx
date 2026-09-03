import { useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import { APP_LANGUAGE_NAMES } from '@/shared/constants/appLanguages';
import { routes } from '@/shared/constants/routes';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { HeightSettingRow } from '@/shared/ui/HeightSettingRow';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { getEffectiveWeightUnit, getWeightUnitSymbol } from '@/shared/utils/weightUnits';
import { useSettingsReminderToggles } from '../hooks/useSettingsReminderToggles';
import { useSettingsSnapshotQuery } from '../hooks/useSettingsSnapshotQuery';
import { ReminderSettingRow } from '../ui/ReminderSettingRow';
import { createSettingsGoalViewModel } from '../utils/createSettingsGoalViewModel';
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
        <ScriptAwareText fonts={fonts} style={styles.settingValue}>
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
  const settingsSnapshotQuery = useSettingsSnapshotQuery();
  const { fonts, locale, t } = useAppTranslation(
    settingsSnapshotQuery.data?.settings.languagePreference,
  );
  const reminderToggles = useSettingsReminderToggles(
    settingsSnapshotQuery.data?.settings ?? null,
    locale,
  );

  if (settingsSnapshotQuery.error) {
    return (
      <AppDataErrorView
        languagePreference={settingsSnapshotQuery.data?.settings.languagePreference}
        onRetry={settingsSnapshotQuery.reload}
        variant="tab"
      />
    );
  }

  if (!settingsSnapshotQuery.data) {
    return <AppDataLoadingView variant="tab" />;
  }

  const { settings } = settingsSnapshotQuery.data;
  const { targetWeight } = settings;
  const weightUnit = getEffectiveWeightUnit(settings.weightUnit, locale);
  const {
    currentWeightText,
    targetWeightText,
    goalAccessibilityLabel,
    goalProgressPercent,
    goalProgressText,
    goalRemainingText,
  } = createSettingsGoalViewModel(settingsSnapshotQuery.data, weightUnit, t);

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
          accessibilityLabel={goalAccessibilityLabel}
          accessibilityRole="button"
          android_ripple={{ color: colors.controlSubtle }}
          onPress={() => router.push(routes.targetWeight)}
          style={({ pressed }) => [
            styles.goalCard,
            targetWeight === null && styles.goalCardUnset,
            pressed && styles.goalCardPressed,
          ]}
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
          {targetWeight === null ? (
            <ScriptAwareText fonts={fonts} style={styles.goalEmptyHint}>
              {t('settings.setTargetToTrack')}
            </ScriptAwareText>
          ) : (
            <>
              <View
                accessibilityRole="progressbar"
                accessibilityValue={{
                  max: 100,
                  min: 0,
                  ...(goalProgressPercent === null
                    ? { text: goalProgressText }
                    : { now: goalProgressPercent }),
                }}
                style={styles.progressTrack}
              >
                {goalProgressPercent !== null && goalProgressPercent > 0 ? (
                  <View style={[styles.progressFill, { width: `${goalProgressPercent}%` }]} />
                ) : null}
              </View>
              <View style={styles.goalFooter}>
                <ScriptAwareText fonts={fonts} style={styles.goalMeta}>
                  {`${t('settings.completed')} ${goalProgressText}`}
                </ScriptAwareText>
                <ScriptAwareText fonts={fonts} style={styles.goalMeta}>
                  {goalRemainingText}
                </ScriptAwareText>
              </View>
            </>
          )}
        </Pressable>

        <ScriptAwareText fonts={fonts} style={styles.sectionTitle} weight="bold">
          {t('settings.recordPreferences')}
        </ScriptAwareText>
        <View style={styles.settingsCard}>
          <SettingsRow
            fonts={fonts}
            label={t('appLanguage.label')}
            onPress={() => router.push(routes.appLanguage)}
            testID="settings.language.open"
            value={
              settings.languagePreference === 'system'
                ? t('appLanguage.systemValue', { language: APP_LANGUAGE_NAMES[locale] })
                : APP_LANGUAGE_NAMES[locale]
            }
          />
          <View style={styles.divider} />
          <HeightSettingRow
            fonts={fonts}
            label={t('height.optional')}
            onPress={() => router.push(routes.height)}
            privacy={t('height.privacy')}
            testID="settings.height.open"
            value={settings.heightCm === null ? t('targetWeight.unset') : `${settings.heightCm} cm`}
            variant="settings"
          />
          <View style={styles.divider} />
          <SettingsRow
            fonts={fonts}
            label={t('settings.weightUnit')}
            onPress={() => router.push(routes.weightUnit)}
            testID="settings.weight-unit.open"
            value={getWeightUnitSymbol(weightUnit)}
          />
          <View style={styles.divider} />
          <ReminderSettingRow
            enabled={reminderToggles.morningReminderEnabled}
            enabledStateLabel={t(
              reminderToggles.morningReminderEnabled ? 'settings.enabled' : 'settings.disabled',
            )}
            fonts={fonts}
            label={t('settings.morningReminder')}
            onEnabledChange={reminderToggles.setMorningReminderEnabled}
            onTimePress={() => router.push(routes.morningReminderTime)}
            setTimeLabel={t('settings.setReminderTime')}
            switchDisabled={reminderToggles.morningReminderPending}
            testIDPrefix="settings.morning-reminder"
            time={settings.morningReminderTime}
          />
          <View style={styles.divider} />
          <ReminderSettingRow
            enabled={reminderToggles.eveningReminderEnabled}
            enabledStateLabel={t(
              reminderToggles.eveningReminderEnabled ? 'settings.enabled' : 'settings.disabled',
            )}
            fonts={fonts}
            label={t('settings.eveningReminder')}
            onEnabledChange={reminderToggles.setEveningReminderEnabled}
            onTimePress={() => router.push(routes.eveningReminderTime)}
            setTimeLabel={t('settings.setReminderTime')}
            switchDisabled={reminderToggles.eveningReminderPending}
            testIDPrefix="settings.evening-reminder"
            time={settings.eveningReminderTime}
          />
        </View>

        <Pressable
          accessibilityLabel={`${t('settings.dataPrivacy')}, ${t('settings.exportDelete')}`}
          accessibilityRole="button"
          android_ripple={{ color: colors.controlSubtle }}
          onPress={() => router.push(routes.dataPrivacy)}
          style={({ pressed }) => [styles.privacyCard, pressed && styles.privacyCardPressed]}
          testID="settings.data-privacy.open"
        >
          <ScriptAwareText fonts={fonts} style={styles.settingLabel} weight="medium">
            {t('settings.dataPrivacy')}
          </ScriptAwareText>
          <View style={styles.settingValueGroup}>
            <ScriptAwareText fonts={fonts} style={styles.privacyValue}>
              {t('settings.exportDelete')}
            </ScriptAwareText>
            <ChevronRightBrandIcon height={9} width={5} />
          </View>
        </Pressable>

        <ScriptAwareText fonts={fonts} style={styles.controlBody}>
          {t('settings.localDataNote')}
        </ScriptAwareText>
      </ScrollView>
    </AppTabScene>
  );
}
