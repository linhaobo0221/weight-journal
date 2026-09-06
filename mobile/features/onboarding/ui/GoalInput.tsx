import { Pressable, TextInput, useWindowDimensions, View } from 'react-native';
import GoalEmblem from '@/assets/onboarding/goal-emblem.svg';
import type { useGoalController } from '@/features/onboarding/hooks/useGoalController';
import { colors } from '@/shared/constants/designTokens';
import { AppText } from '@/shared/ui/AppText';
import { getGoalNumberSize, styles } from './GoalInput.styles';

export function GoalInput({ controller }: { controller: ReturnType<typeof useGoalController> }) {
  const { fontScale } = useWindowDimensions();
  const { language, copy, editing, inputRef } = controller;
  return (
    <View style={styles.card}>
      <GoalEmblem width={84} height={72} style={styles.emblem} accessible={false} />
      <AppText language={language} style={styles.label}>
        {copy.goal.label}
      </AppText>
      <View style={styles.readout}>
        <TextInput
          ref={inputRef}
          value={controller.text}
          placeholder={controller.placeholder}
          placeholderTextColor={colors.ink}
          onFocus={controller.beginInput}
          onChangeText={controller.changeText}
          onBlur={controller.endInput}
          onSubmitEditing={() => controller.finishInput()}
          accessibilityLabel={`${copy.goal.label} (${controller.unit})`}
          accessibilityLanguage={language}
          accessibilityHint={controller.error ?? copy.goal.edit}
          keyboardType="decimal-pad"
          inputMode="decimal"
          returnKeyType="done"
          submitBehavior="submit"
          selectTextOnFocus
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          maxLength={12}
          maxFontSizeMultiplier={1.5}
          selectionColor={colors.action}
          cursorColor={colors.action}
          style={[
            styles.number,
            getGoalNumberSize(fontScale, (controller.text || controller.placeholder).length),
          ]}
          testID="goal-input"
        />
        <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.unit}>
          {controller.unit}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={editing ? copy.common.done : copy.goal.edit}
        onPress={() => (editing ? controller.finishInput() : controller.beginInput())}
        hitSlop={12}
        style={styles.edit}
      >
        <AppText language={language} style={styles.editText}>
          {editing ? copy.common.done : copy.goal.edit}
        </AppText>
      </Pressable>
      {controller.error && (
        <AppText
          language={language}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.error}
        >
          {controller.error}
        </AppText>
      )}
    </View>
  );
}
