import { useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import { useTargetWeight } from '@/features/target-weight/context/TargetWeightContext';
import { routes } from '@/shared/constants/routes';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './SettingsPage.styles';

type SettingsRowProps = {
  fonts: LocalizedFontFamilies;
  label: string;
  value: string;
};

function SettingsRow({ fonts, label, value }: SettingsRowProps) {
  return (
    <View style={styles.settingRow}>
      <ScriptAwareText fonts={fonts} style={styles.settingLabel} weight="medium">
        {label}
      </ScriptAwareText>
      <View style={styles.settingValueGroup}>
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.settingValue}>
          {value}
        </ScriptAwareText>
        <ChevronRightBrandIcon aria-hidden height={9} width={5} />
      </View>
    </View>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { targetWeight } = useTargetWeight();
  const { fonts, t } = useAppTranslation();
  const currentWeight = 61.8;
  const remainingWeight = Math.max(0, currentWeight - Number(targetWeight)).toFixed(1);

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
          accessibilityLabel={`${t('targetWeight.title')}, ${targetWeight} kg, ${t('settings.edit')}`}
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
              {`${t('settings.currentWeight')} ${currentWeight.toFixed(1)} kg`}
            </ScriptAwareText>
            <ScriptAwareText fonts={fonts} style={styles.goalValue} weight="medium">
              {`${t('settings.targetWeight')} ${targetWeight} kg`}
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
              {`${t('settings.remaining')} ${remainingWeight} kg`}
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
            value={`07:00 · ${t('settings.enabled')}`}
          />
          <View style={styles.divider} />
          <SettingsRow
            fonts={fonts}
            label={t('settings.eveningReminder')}
            value={`21:30 · ${t('settings.enabled')}`}
          />
          <View style={styles.divider} />
          <SettingsRow fonts={fonts} label={t('settings.weightUnit')} value="kg" />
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
