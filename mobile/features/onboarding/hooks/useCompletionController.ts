import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useOnboardingDraft } from '@/features/onboarding/hooks/OnboardingDraftProvider';
import { completeOnboarding } from '@/features/onboarding/use-cases/completeOnboarding';
import { type PermissionChoice, useAppSettings } from '@/features/settings';

export function useCompletionController() {
  const { language, copy, draft } = useOnboardingDraft();
  const { reloadSettings } = useAppSettings();

  const [status, setStatus] = useState<'idle' | 'submitting' | 'saved' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const locked = useRef(false);
  const mounted = useRef(true);
  const lastChoice = useRef<PermissionChoice>('requested');

  usePreventRemove(status === 'submitting', () => {
    /* 提交期间阻止返回，保持事务使用的草稿稳定。 */
  });

  const submit = useCallback(
    async (choice: PermissionChoice) => {
      if (locked.current) {
        return;
      }

      locked.current = true;
      lastChoice.current = choice;
      setStatus('submitting');
      setError(null);

      try {
        const submitResult = await completeOnboarding(draft, choice, copy.reminder.title);

        if (!mounted.current) {
          return;
        }

        if (submitResult.kind !== 'saved') {
          setStatus('error');

          setError(
            submitResult.kind === 'invalid'
              ? copy.notification.invalidDraft
              : copy.notification.saveError,
          );

          return;
        }

        // 先解除页面移除保护，再发布已提交设置。
        setStatus('saved');
        await reloadSettings();
      } catch {
        if (mounted.current) {
          setStatus('error');
          setError(copy.notification.saveError);
        }
      } finally {
        locked.current = false;
      }
    },
    [draft, copy, reloadSettings],
  );

  const retry = useCallback(() => submit(lastChoice.current), [submit]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  return {
    language,
    copy,
    reminders: draft.reminders,
    error,
    busy: status === 'submitting' || status === 'saved',
    submit,
    retry,
  };
}
