import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import VisibilityHideIcon from '@/assets/icons/visibility-hide.svg';
import VisibilityShowIcon from '@/assets/icons/visibility-show.svg';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { BACKUP_PASSPHRASE_MAX_LENGTH } from '../backupImageModule';
import { styles } from './BackupPassphraseField.styles';

type BackupPassphraseFieldProps = {
  errorMessage?: string | null;
  fonts: LocalizedFontFamilies;
  hideLabel: string;
  label: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  showLabel: string;
  testID: string;
  value: string;
};

export function BackupPassphraseField({
  errorMessage,
  fonts,
  hideLabel,
  label,
  onChangeText,
  placeholder,
  showLabel,
  testID,
  value,
}: BackupPassphraseFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const VisibilityIcon = isVisible ? VisibilityHideIcon : VisibilityShowIcon;

  return (
    <View style={styles.fieldGroup}>
      <ScriptAwareText fonts={fonts} style={styles.label} weight="medium">
        {label}
      </ScriptAwareText>
      <View style={[styles.inputShell, errorMessage ? styles.inputShellError : null]}>
        <TextInput
          accessibilityLabel={label}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect={false}
          importantForAutofill="no"
          maxLength={BACKUP_PASSPHRASE_MAX_LENGTH}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={!isVisible}
          selectionColor={colors.brand}
          style={[styles.input, { fontFamily: fonts.regular }]}
          testID={testID}
          textContentType="none"
          value={value}
        />
        <Pressable
          accessibilityLabel={isVisible ? hideLabel : showLabel}
          accessibilityRole="button"
          hitSlop={6}
          onPress={() => setIsVisible((visible) => !visible)}
          style={({ pressed }) => [styles.visibilityButton, pressed && styles.buttonPressed]}
          testID={`${testID}.visibility`}
        >
          <VisibilityIcon aria-hidden height={22} width={22} />
        </Pressable>
      </View>
      {errorMessage ? (
        <ScriptAwareText accessibilityRole="alert" fonts={fonts} style={styles.errorText}>
          {errorMessage}
        </ScriptAwareText>
      ) : null}
    </View>
  );
}
