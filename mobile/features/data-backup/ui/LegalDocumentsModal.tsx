import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import type { TranslationKey } from '@/shared/constants/translations';
import type { Translate } from '@/shared/hooks/useAppTranslation';
import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './LegalDocumentsModal.styles';

type LegalDocumentId = 'privacy' | 'terms';

const SHEET_ENTER_DURATION_MS = 220;
const BACKDROP_ENTER_DURATION_MS = 150;
const BACKDROP_VISIBLE_OPACITY = 0.7;
const MODAL_EXIT_DURATION_MS = 150;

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
      titleKey: 'legalDocuments.privacyPurposeTitle',
      bodyKey: 'legalDocuments.privacyPurposeBody',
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
      titleKey: 'legalDocuments.privacyWebsiteTitle',
      bodyKey: 'legalDocuments.privacyWebsiteBody',
    },
    {
      titleKey: 'legalDocuments.privacyThirdPartiesTitle',
      bodyKey: 'legalDocuments.privacyThirdPartiesBody',
    },
    {
      titleKey: 'legalDocuments.privacyRetentionTitle',
      bodyKey: 'legalDocuments.privacyRetentionBody',
    },
    {
      titleKey: 'legalDocuments.privacySecurityTitle',
      bodyKey: 'legalDocuments.privacySecurityBody',
    },
    {
      titleKey: 'legalDocuments.privacyChildrenTitle',
      bodyKey: 'legalDocuments.privacyChildrenBody',
    },
    {
      titleKey: 'legalDocuments.privacyRightsTitle',
      bodyKey: 'legalDocuments.privacyRightsBody',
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
      titleKey: 'legalDocuments.termsBackupTitle',
      bodyKey: 'legalDocuments.termsBackupBody',
    },
    {
      titleKey: 'legalDocuments.termsLicenseTitle',
      bodyKey: 'legalDocuments.termsLicenseBody',
    },
    {
      titleKey: 'legalDocuments.termsProhibitedTitle',
      bodyKey: 'legalDocuments.termsProhibitedBody',
    },
    {
      titleKey: 'legalDocuments.termsThirdPartiesTitle',
      bodyKey: 'legalDocuments.termsThirdPartiesBody',
    },
    {
      titleKey: 'legalDocuments.termsAvailabilityTitle',
      bodyKey: 'legalDocuments.termsAvailabilityBody',
    },
    {
      titleKey: 'legalDocuments.termsWarrantyTitle',
      bodyKey: 'legalDocuments.termsWarrantyBody',
    },
    {
      titleKey: 'legalDocuments.termsLiabilityTitle',
      bodyKey: 'legalDocuments.termsLiabilityBody',
    },
    {
      titleKey: 'legalDocuments.termsIndemnityTitle',
      bodyKey: 'legalDocuments.termsIndemnityBody',
    },
    {
      titleKey: 'legalDocuments.termsTerminationTitle',
      bodyKey: 'legalDocuments.termsTerminationBody',
    },
    {
      titleKey: 'legalDocuments.termsChangesTitle',
      bodyKey: 'legalDocuments.termsChangesBody',
    },
    {
      titleKey: 'legalDocuments.termsLawTitle',
      bodyKey: 'legalDocuments.termsLawBody',
    },
    {
      titleKey: 'legalDocuments.termsGeneralTitle',
      bodyKey: 'legalDocuments.termsGeneralBody',
    },
  ],
};

type LegalDocumentsModalProps = {
  fonts: LocalizedFontFamilies;
  t: Translate;
  onDismiss: () => void;
  visible: boolean;
};

export function LegalDocumentsModal({ fonts, onDismiss, t, visible }: LegalDocumentsModalProps) {
  const { bottom: bottomInset } = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const reduceMotionEnabled = useReduceMotionEnabled();
  const scrollViewRef = useRef<ScrollView>(null);
  const sheetTranslateY = useRef(new Animated.Value(Math.max(windowHeight, 1))).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const transitionRef = useRef<Animated.CompositeAnimation | null>(null);
  const visibleRef = useRef(visible);
  const [isModalMounted, setIsModalMounted] = useState(visible);
  const [selectedDocument, setSelectedDocument] = useState<LegalDocumentId>('privacy');
  visibleRef.current = visible;

  const requestDismiss = useCallback(() => {
    if (visibleRef.current) {
      onDismiss();
    }
  }, [onDismiss]);

  useEffect(() => {
    if (visible && !isModalMounted) {
      transitionRef.current?.stop();
      sheetTranslateY.setValue(Math.max(windowHeight, 1));
      backdropOpacity.setValue(0);
      setIsModalMounted(true);
      return;
    }

    if (!isModalMounted) {
      return;
    }

    transitionRef.current?.stop();

    if (reduceMotionEnabled) {
      sheetTranslateY.setValue(visible ? 0 : Math.max(windowHeight, 1));
      backdropOpacity.setValue(visible ? BACKDROP_VISIBLE_OPACITY : 0);

      if (!visible) {
        setIsModalMounted(false);
      }

      return;
    }

    const transition = visible
      ? Animated.sequence([
          Animated.timing(sheetTranslateY, {
            duration: SHEET_ENTER_DURATION_MS,
            easing: Easing.out(Easing.cubic),
            isInteraction: false,
            toValue: 0,
            useNativeDriver: true,
          }),
          Animated.timing(backdropOpacity, {
            duration: BACKDROP_ENTER_DURATION_MS,
            easing: Easing.linear,
            isInteraction: false,
            toValue: BACKDROP_VISIBLE_OPACITY,
            useNativeDriver: true,
          }),
        ])
      : Animated.parallel([
          Animated.timing(sheetTranslateY, {
            duration: MODAL_EXIT_DURATION_MS,
            easing: Easing.in(Easing.cubic),
            isInteraction: false,
            toValue: Math.max(windowHeight, 1),
            useNativeDriver: true,
          }),
          Animated.timing(backdropOpacity, {
            duration: MODAL_EXIT_DURATION_MS,
            easing: Easing.linear,
            isInteraction: false,
            toValue: 0,
            useNativeDriver: true,
          }),
        ]);

    transitionRef.current = transition;
    transition.start(({ finished }) => {
      if (transitionRef.current === transition) {
        transitionRef.current = null;
      }

      if (finished && !visibleRef.current) {
        setIsModalMounted(false);
      }
    });

    return () => {
      transition.stop();
    };
  }, [
    backdropOpacity,
    isModalMounted,
    reduceMotionEnabled,
    sheetTranslateY,
    visible,
    windowHeight,
  ]);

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
      animationType="none"
      onRequestClose={requestDismiss}
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent
      visible={isModalMounted}
    >
      <View style={styles.modalRoot}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable accessible={false} onPress={requestDismiss} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(bottomInset, 8),
              transform: [{ translateY: sheetTranslateY }],
            },
          ]}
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
              onPress={requestDismiss}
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
        </Animated.View>
      </View>
    </Modal>
  );
}
