type PasswordDraft = Readonly<{
  password: string;
  confirmation: string;
  passwordTouched: boolean;
  confirmationTouched: boolean;
}>;

export type BackupPasswordValidation = Readonly<{
  passwordInvalid: boolean;
  confirmationInvalid: boolean;
  ready: boolean;
}>;

/** 只校验本页草稿；不修正口令内容，也不将结果视为备份创建成功。 */
export function getBackupPasswordValidation({
  password,
  confirmation,
  passwordTouched,
  confirmationTouched,
}: PasswordDraft): BackupPasswordValidation {
  const passwordValid = password.length >= 6 && !/[^A-Za-z0-9]/.test(password);
  const matches = password === confirmation;

  return {
    passwordInvalid: passwordTouched && !passwordValid,
    confirmationInvalid: confirmationTouched && passwordValid && !matches,
    ready: passwordValid && matches,
  };
}
