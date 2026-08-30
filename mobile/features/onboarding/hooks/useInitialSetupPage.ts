import { useCallback, useState } from 'react';

export function useInitialSetupPage() {
  const [morningReminderEnabled, setMorningReminderEnabled] = useState(true);
  const [eveningReminderEnabled, setEveningReminderEnabled] = useState(true);

  const handleTargetWeightPress = useCallback(() => {
    // 目标体重编辑流程会在对应画面实现时接入。
  }, []);

  const handleStartRecordingPress = useCallback(() => {
    // 下一画面会在对应 Figma 画面实现时接入。
  }, []);

  return {
    eveningReminderEnabled,
    handleStartRecordingPress,
    handleTargetWeightPress,
    morningReminderEnabled,
    setEveningReminderEnabled,
    setMorningReminderEnabled,
  };
}
