import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { TranslationKey } from '@/shared/constants/translations';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './LegalDocumentsModal.styles';

type LegalDocumentId = 'privacy' | 'terms';

type LegalSection = {
  bodyKey: TranslationKey;
  titleKey: TranslationKey;
};

const DOCUMENT_SECTIONS: Record<LegalDocumentId, readonly LegalSection[]> = {
  privacy: [
    {
      titleKey: 'legalDocuments.privacyOverviewTitle',
      bodyKey: 'legalDocuments.privacyOverviewBody',
    },
    {
      titleKey: 'legalDocuments.privacyLocalDataTitle',
      bodyKey: 'legalDocuments.privacyLocalDataBody',
    },
    {
      titleKey: 'legalDocuments.privacyCollectionTitle',
      bodyKey: 'legalDocuments.privacyCollectionBody',
    },
    {
      titleKey: 'legalDocuments.privacyNotificationsTitle',
      bodyKey: 'legalDocuments.privacyNotificationsBody',
    },
    {
      titleKey: 'legalDocuments.privacyBackupTitle',
      bodyKey: 'legalDocuments.privacyBackupBody',
    },
    {
      titleKey: 'legalDocuments.privacyRetentionTitle',
      bodyKey: 'legalDocuments.privacyRetentionBody',
    },
    {
      titleKey: 'legalDocuments.privacyChangesTitle',
      bodyKey: 'legalDocuments.privacyChangesBody',
    },
  ],
  terms: [
    {
      titleKey: 'legalDocuments.termsScopeTitle',
      bodyKey: 'legalDocuments.termsScopeBody',
    },
    {
      titleKey: 'legalDocuments.termsPurposeTitle',
      bodyKey: 'legalDocuments.termsPurposeBody',
    },
    {
      titleKey: 'legalDocuments.termsMedicalTitle',
      bodyKey: 'legalDocuments.termsMedicalBody',
    },
    {
      titleKey: 'legalDocuments.termsResponsibilitiesTitle',
      bodyKey: 'legalDocuments.termsResponsibilitiesBody',
    },
    {
      titleKey: 'legalDocuments.termsLicenseTitle',
      bodyKey: 'legalDocuments.termsLicenseBody',
    },
    {
      titleKey: 'legalDocuments.termsAvailabilityTitle',
      bodyKey: 'legalDocuments.termsAvailabilityBody',
    },
    {
      titleKey: 'legalDocuments.termsChangesTitle',
      bodyKey: 'legalDocuments.termsChangesBody',
    },
  ],
};

type LegalDocumentsModalProps = {
  onDismiss: () => void;
  visible: boolean;
};

export function LegalDocumentsModal({ onDismiss, visible }: LegalDocumentsModalProps) {
  const { bottom: bottomInset } = useSafeAreaInsets();
  const { fonts, t } = useAppTranslation();
  const reduceMotionEnabled = useReduceMotionEnabled();
  const scrollViewRef = useRef<ScrollView>(null);
  const [selectedDocument, setSelectedDocument] = useState<LegalDocumentId>('privacy');

  useEffect(() => {
    if (visible) {
      setSelectedDocument('privacy');
      scrollViewRef.current?.scrollTo({ animated: false, y: 0 });
    }
  }, [visible]);

  const selectDocument = (documentId: LegalDocumentId) => {
    setSelectedDocument(documentId);
    scrollViewRef.current?.scrollTo({ animated: false, y: 0 });
  };

  const tabs: readonly { id: LegalDocumentId; label: string }[] = [
    { id: 'privacy', label: t('legalDocuments.privacyTab') },
    { id: 'terms', label: t('legalDocuments.termsTab') },
  ];

  return (
    <Modal
      animationType={reduceMotionEnabled ? 'none' : 'slide'}
      onRequestClose={onDismiss}
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.modalRoot}>
        <Pressable accessible={false} onPress={onDismiss} style={styles.backdrop} />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, { paddingBottom: Math.max(bottomInset, 8) }]}
          testID="data-privacy.legal.modal"
        >
          <View accessible={false} style={styles.handleArea}>
            <View style={styles.handle} />
          </View>

          <View style={styles.header}>
            <ScriptAwareText
              accessibilityRole="header"
              fonts={fonts}
              style={styles.title}
              weight="bold"
            >
              {t('legalDocuments.title')}
            </ScriptAwareText>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={onDismiss}
              style={({ pressed }) => [styles.closeButton, pressed && styles.controlPressed]}
              testID="data-privacy.legal.close"
            >
              <ScriptAwareText fonts={fonts} style={styles.closeLabel} weight="medium">
                {t('legalDocuments.close')}
              </ScriptAwareText>
            </Pressable>
          </View>

          <View accessibilityRole="tablist" style={styles.tabs}>
            {tabs.map((tab) => {
              const isSelected = tab.id === selectedDocument;

              return (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isSelected }}
                  key={tab.id}
                  onPress={() => selectDocument(tab.id)}
                  style={({ pressed }) => [
                    styles.tab,
                    isSelected && styles.tabSelected,
                    pressed && styles.controlPressed,
                  ]}
                  testID={`data-privacy.legal.${tab.id}-tab`}
                >
                  <ScriptAwareText
                    fonts={fonts}
                    style={[styles.tabLabel, isSelected && styles.tabLabelSelected]}
                    weight="medium"
                  >
                    {tab.label}
                  </ScriptAwareText>
                </Pressable>
              );
            })}
          </View>

          <ScrollView
            alwaysBounceVertical={false}
            bounces={false}
            contentContainerStyle={styles.documentContent}
            contentInsetAdjustmentBehavior="never"
            overScrollMode="never"
            ref={scrollViewRef}
            showsVerticalScrollIndicator
            style={styles.documentScroll}
          >
            <ScriptAwareText fonts={fonts} style={styles.effectiveDate}>
              {t('legalDocuments.effectiveDate')}
            </ScriptAwareText>
            {DOCUMENT_SECTIONS[selectedDocument].map((section) => (
              <View key={section.titleKey} style={styles.section}>
                <ScriptAwareText fonts={fonts} style={styles.sectionTitle} weight="bold">
                  {t(section.titleKey)}
                </ScriptAwareText>
                <ScriptAwareText fonts={fonts} style={styles.sectionBody}>
                  {t(section.bodyKey)}
                </ScriptAwareText>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
