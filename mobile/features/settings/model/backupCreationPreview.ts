export const backupCreationSteps = ['read', 'encrypt', 'prepare'] as const;

export type BackupCreationStep = (typeof backupCreationSteps)[number];

export type BackupStepStatus = 'pending' | 'processing' | 'complete';

export type BackupProgress = Readonly<{
  completedSteps: number;
}>;

/** 阶段完成数同时驱动步骤文字与进度，不单独维护三行的成功标记。 */
export function getBackupStepStatus({
  stepIndex,
  completedSteps,
}: Readonly<{ stepIndex: number; completedSteps: number }>): BackupStepStatus {
  if (stepIndex < completedSteps) {
    return 'complete';
  }

  if (stepIndex === completedSteps) {
    return 'processing';
  }

  return 'pending';
}
