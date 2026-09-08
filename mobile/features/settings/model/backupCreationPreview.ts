/** 仅用于产品批准的生成流程演示，不表示本机数据库或真实备份内容。 */
export const backupPreviewSample = {
  recordsCount: 180,
  createdAtLabel: '2026/09/04 21:30',
} as const;

export const backupMockStepDurationMs = 2_000;

export const backupCreationSteps = ['read', 'encrypt', 'prepare'] as const;

export type BackupCreationStep = (typeof backupCreationSteps)[number];

export type BackupStepStatus = 'pending' | 'processing' | 'complete';

export type BackupMockProgress = Readonly<{
  completedSteps: number;
  remainingMs: number;
  startedAtMs: number | null;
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
