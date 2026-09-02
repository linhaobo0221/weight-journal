import { useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BackupExportIcon from '@/assets/icons/backup-export.svg';
import BackupRestoreIcon from '@/assets/icons/backup-restore.svg';
import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import { routes } from '@/shared/constants/routes';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { LegalDocumentsModal } from '../ui/LegalDocumentsModal';
import { styles } from './DataPrivacyPage.styles';

type ActionCardProps = {
  action: string;
  body: string;
  icon: ReactNode;
  onPress: () => void;
  testID: string;
  title: string;
};

function ActionCard({ action, body, icon, onPress, testID, title }: ActionCardProps) {
  const { fonts } = useAppTranslation();

  return (
    <Pressable
      accessibilityLabel={`${title}。${body}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.actionCard, pressed && styles.actionCardPressed]}
      testID={testID}
    >
      <View style={styles.iconBadge}>{icon}</View>
      <View style={styles.actionCopy}>
        <ScriptAwareText fonts={fonts} style={styles.actionTitle} weight="medium">
          {title}
        </ScriptAwareText>
        <ScriptAwareText fonts={fonts} style={styles.actionBody}>
          {body}
        </ScriptAwareText>
        <View style={styles.actionFooter}>
          <ScriptAwareText fonts={fonts} style={styles.actionLabel} weight="medium">
            {action}
          </ScriptAwareText>
          <ChevronRightBrandIcon aria-hidden height={9} width={5} />
        </View>
      </View>
    </Pressable>
  );
}

export default function DataPrivacyPage() {
  const router = useRouter();
  const { fonts, t } = useAppTranslation();
  const [isLegalModalVisible, setIsLegalModalVisible] = useState(false);

  return (
    <>
      <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
        <AppBackHeader
          accessibilityLabel={t('dataPrivacy.back')}
          fonts={fonts}
          onBackPress={() => router.back()}
          testID="data-privacy.back"
          title={t('dataPrivacy.title')}
        />
        <ScrollView
          alwaysBounceVertical={false}
          bounces={false}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="never"
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
          style={styles.scrollView}
        >
          <ScriptAwareText fonts={fonts} style={styles.description}>
            {t('dataPrivacy.description')}
          </ScriptAwareText>
          <ActionCard
            action={t('dataPrivacy.exportAction')}
            body={t('dataPrivacy.exportBody')}
            icon={<BackupExportIcon aria-hidden height={24} width={24} />}
            onPress={() => router.push(routes.exportBackup)}
            testID="data-privacy.export"
            title={t('dataPrivacy.exportTitle')}
          />
          <ActionCard
            action={t('dataPrivacy.restoreAction')}
            body={t('dataPrivacy.restoreBody')}
            icon={<BackupRestoreIcon aria-hidden height={24} width={24} />}
            onPress={() => router.push(routes.restoreBackup)}
            testID="data-privacy.restore"
            title={t('dataPrivacy.restoreTitle')}
          />
          <View style={styles.localCard}>
            <View style={styles.localDot} />
            <View style={styles.localCopy}>
              <ScriptAwareText fonts={fonts} style={styles.localTitle} weight="medium">
                {t('dataPrivacy.localTitle')}
              </ScriptAwareText>
              <ScriptAwareText fonts={fonts} style={styles.localBody}>
                {t('dataPrivacy.localBody')}
              </ScriptAwareText>
            </View>
          </View>
          <Pressable
            accessibilityRole="link"
            onPress={() => setIsLegalModalVisible(true)}
            style={({ pressed }) => [styles.legalLink, pressed && styles.legalLinkPressed]}
            testID="data-privacy.legal.open"
          >
            <ScriptAwareText fonts={fonts} style={styles.legalLinkLabel}>
              {t('legalDocuments.open')}
            </ScriptAwareText>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
      <LegalDocumentsModal
        onDismiss={() => setIsLegalModalVisible(false)}
        visible={isLegalModalVisible}
      />
    </>
  );
}
