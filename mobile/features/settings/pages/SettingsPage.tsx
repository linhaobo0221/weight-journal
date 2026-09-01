import { useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import { routes } from '@/shared/constants/routes';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { calculateGoalWeightProgress } from '@/shared/utils/calculateGoalWeightProgress';
import {
  formatWeightWithUnit,
  getEffectiveWeightUnit,
  getWeightUnitSymbol,
} from '@/shared/utils/weightUnits';

import { useSettingsReminderToggles } from '../hooks/useSettingsReminderToggles';
import { useSettingsSnapshotQuery } from '../hooks/useSettingsSnapshotQuery';
import { ReminderSettingRow } from '../ui/ReminderSettingRow';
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
  const settingsSnapshotQuery = useSettingsSnapshotQuery();
  const { fonts, locale, systemLanguageCode, t } = useAppTranslation();
  const reminderToggles = useSettingsReminderToggles(
    settingsSnapshotQuery.data?.settings ?? null,
    locale,
  );

  if (settingsSnapshotQuery.error) {
    return <AppDataErrorView onRetry={settingsSnapshotQuery.reload} variant="tab" />;
  }

  if (!settingsSnapshotQuery.data) {
    return <AppDataLoadingView variant="tab" />;
  }

  const { firstWeightRecord, latestWeightRecord, settings } = settingsSnapshotQuery.data;
  const { targetWeight } = settings;
  const weightUnit = getEffectiveWeightUnit(settings.weightUnit, systemLanguageCode);
  const currentWeightText = latestWeightRecord
    ? formatWeightWithUnit(latestWeightRecord.weight, weightUnit)
    : t('targetWeight.noCurrentWeight');
  const targetWeightText =
    targetWeight === null
      ? t('targetWeight.unset')
      : formatWeightWithUnit(targetWeight, weightUnit);
  const goalProgress = calculateGoalWeightProgress({
    currentWeight: latestWeightRecord?.weight ?? null,
    startWeight: firstWeightRecord?.weight ?? null,
    targetWeight,
  });
  const goalProgressText =
    goalProgress.progressPercent === null
      ? t('settings.progressUnavailable')
      : `${goalProgress.progressPercent}%`;
  const goalRemainingText =
    targetWeight === null
      ? `${t('settings.remaining')} ${t('targetWeight.unset')}`
      : goalProgress.remainingKilograms === null
        ? t('settings.recordWeightToCalculate')
        : goalProgress.isReached
          ? t('settings.goalReached')
          : `${t('settings.remaining')} ${formatWeightWithUnit(
              goalProgress.remainingKilograms,
              weightUnit,
            )}`;
  const goalAccessibilityLabel =
    targetWeight === null
      ? `${t('targetWeight.title')}, ${t('settings.currentWeight')} ${currentWeightText}, ${t('settings.targetWeight')} ${targetWeightText}, ${t('settings.setTargetToTrack')}, ${t('settings.edit')}`
      : `${t('targetWeight.title')}, ${t('settings.currentWeight')} ${currentWeightText}, ${t('settings.targetWeight')} ${targetWeightText}, ${t('settings.completed')} ${goalProgressText}, ${goalRemainingText}, ${t('settings.edit')}`;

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
                  ...(goalProgress.progressPercent === null
                    ? { text: goalProgressText }
                    : { now: goalProgress.progressPercent }),
                }}
                style={styles.progressTrack}
              >
                {goalProgress.progressPercent !== null && goalProgress.progressPercent > 0 ? (
                  <View
                    style={[styles.progressFill, { width: `${goalProgress.progressPercent}%` }]}
                  />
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
          <View style={styles.divider} />
          <SettingsRow
            fonts={fonts}
            label={t('settings.weightUnit')}
            onPress={() => router.push(routes.weightUnit)}
            testID="settings.weight-unit.open"
            value={getWeightUnitSymbol(weightUnit)}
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
