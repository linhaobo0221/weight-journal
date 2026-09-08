import type { BackupCreationStep } from '@/features/settings/model/backupCreationPreview';

type MockStepInput = Readonly<{ remainingMs: number; signal: AbortSignal }>;

/** 调用方在每次阶段结束或取消时 abort，释放该阶段的计时与监听。 */
function waitForMockStep({ remainingMs, signal }: MockStepInput): Promise<boolean> {
  if (signal.aborted) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(true), remainingMs);

    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        resolve(false);
      },
      { once: true },
    );
  });
}

/** 第一步仅模拟读取耗时，不查询 SQLite 或构造用户记录。 */
export function simulateReadLocalRecords(input: MockStepInput): Promise<boolean> {
  return waitForMockStep(input);
}

/** 第二步仅模拟生成耗时，不接收口令，也不执行图片编码或加密。 */
export function simulateGenerateEncryptedImage(input: MockStepInput): Promise<boolean> {
  return waitForMockStep(input);
}

/** 第三步仅模拟准备耗时，不创建文件或申请保存权限。 */
export function simulatePrepareBackupSave(input: MockStepInput): Promise<boolean> {
  return waitForMockStep(input);
}

export function runBackupMockStep({
  step,
  ...input
}: MockStepInput & Readonly<{ step: BackupCreationStep }>): Promise<boolean> {
  switch (step) {
    case 'read':
      return simulateReadLocalRecords(input);
    case 'encrypt':
      return simulateGenerateEncryptedImage(input);
    case 'prepare':
      return simulatePrepareBackupSave(input);
  }
}
