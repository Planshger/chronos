import { useCallback } from 'react';
import { useApiError } from '../errors/ApiError';

const activeCalls = new WeakMap<(value: boolean) => void, number>();

interface withLoadingProps<T> {
  fn: () => Promise<T> | T;
  onLoading: (value: boolean) => void;
}

export function useLoading() {
  const { showError } = useApiError();

  const withLoading = useCallback(
    async <T>(fn: withLoadingProps<T>['fn'], onLoading: withLoadingProps<T>['onLoading']) => {
      const activeCount = activeCalls.get(onLoading) ?? 0;
      if (activeCount === 0) onLoading(true);
      activeCalls.set(onLoading, activeCount + 1);

      try {
        await fn();
      } catch (e) {
        showError(e);
      } finally {
        const remainingCalls = (activeCalls.get(onLoading) ?? 1) - 1;
        if (remainingCalls === 0) {
          activeCalls.delete(onLoading);
          onLoading(false);
        } else {
          activeCalls.set(onLoading, remainingCalls);
        }
      }
    },
    [showError],
  );

  return { withLoading };
}
