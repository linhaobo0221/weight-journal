import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import { APP_LANGUAGE_NAMES } from '@/shared/constants/appLanguages';
import { routes } from '@/shared/constants/routes';
import { colors } from '@/shared/constants/theme';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppScrollView } from '@/shared/ui/AppScrollView';
import { AppSettingLinkRow } from '@/shared/ui/AppSettingLinkRow';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { AppToggleRow } from '@/shared/ui/AppToggleRow';
import { HeightSettingRow } from '@/shared/ui/HeightSettingRow';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { getEffectiveWeightUnit, getWeightUnitSymbol } from '@/shared/utils/weightUnits';
import { useSettingsReminderToggles } from '../hooks/useSettingsReminderToggles';
import { useSettingsSnapshotQuery } from '../hooks/useSettingsSnapshotQuery';
import { createSettingsGoalViewModel } from '../utils/createSettingsGoalViewModel';
import { styles } from './SettingsPage.styles';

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
      <AppScrollView
        contentContainerStyle={styles.content}
        directionalLockEnabled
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
            <ScriptAwareText
              fonts={fonts}
              standardizeUnavailableValue
              style={styles.goalValue}
              weight="medium"
            >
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
                <ScriptAwareText fonts={fonts} standardizeUnavailableValue style={styles.goalMeta}>
                  {`${t('settings.completed')} ${goalProgressText}`}
                </ScriptAwareText>
                <ScriptAwareText fonts={fonts} style={styles.goalMeta}>
                  {goalRemainingText}
                </ScriptAwareText>
              </View>
            </>
          )}
        </Pressable>

        <View style={styles.settingsCard}>
          <AppSettingLinkRow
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
          <AppSettingLinkRow
            fonts={fonts}
            label={t('settings.weightUnit')}
            onPress={() => router.push(routes.weightUnit)}
            testID="settings.weight-unit.open"
            value={getWeightUnitSymbol(weightUnit)}
          />
          <View style={styles.divider} />
          <AppToggleRow
            accessibilityLabel={`${t('settings.morningReminder')}, ${settings.morningReminderTime}, ${t('settings.setReminderTime')}`}
            actionTestID="settings.morning-reminder.time.open"
            detail={settings.morningReminderTime}
            fonts={fonts}
            label={t('settings.morningReminder')}
            layout="inset"
            onValueChange={reminderToggles.setMorningReminderEnabled}
            onPress={() => router.push(routes.morningReminderTime)}
            switchAccessibilityLabel={`${t('settings.morningReminder')}, ${t(reminderToggles.morningReminderEnabled ? 'settings.enabled' : 'settings.disabled')}`}
            switchDisabled={reminderToggles.morningReminderPending}
            switchTestID="settings.morning-reminder.toggle"
            value={reminderToggles.morningReminderEnabled}
          />
          <View style={styles.divider} />
          <AppToggleRow
            accessibilityLabel={`${t('settings.eveningReminder')}, ${settings.eveningReminderTime}, ${t('settings.setReminderTime')}`}
            actionTestID="settings.evening-reminder.time.open"
            detail={settings.eveningReminderTime}
            fonts={fonts}
            label={t('settings.eveningReminder')}
            layout="inset"
            onValueChange={reminderToggles.setEveningReminderEnabled}
            onPress={() => router.push(routes.eveningReminderTime)}
            switchAccessibilityLabel={`${t('settings.eveningReminder')}, ${t(reminderToggles.eveningReminderEnabled ? 'settings.enabled' : 'settings.disabled')}`}
            switchDisabled={reminderToggles.eveningReminderPending}
            switchTestID="settings.evening-reminder.toggle"
            value={reminderToggles.eveningReminderEnabled}
          />
        </View>

        <AppSettingLinkRow
          accessibilityLabel={`${t('settings.dataPrivacy')}, ${t('settings.exportDelete')}`}
          fonts={fonts}
          label={t('settings.dataPrivacy')}
          layout="card"
          onPress={() => router.push(routes.dataPrivacy)}
          testID="settings.data-privacy.open"
          value={t('settings.exportDelete')}
        />

        <ScriptAwareText fonts={fonts} style={styles.controlBody}>
          {t('settings.localDataNote')}
        </ScriptAwareText>
      </AppScrollView>
    </AppTabScene>
  );
}
