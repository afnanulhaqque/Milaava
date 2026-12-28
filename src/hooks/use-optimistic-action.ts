import { useCallback, useState } from "react";

interface UseOptimisticActionOptions<TState, TResult> {
  onError?: (error: unknown, previousState: TState) => void;
  onSuccess?: (result: TResult) => void;
}

/**
 * Applies an immediate optimistic UI update and automatically rolls back
 * if the async request fails.
 */
export function useOptimisticAction<TState>(initialState: TState) {
  const [state, setState] = useState<TState>(initialState);
  const [isPending, setIsPending] = useState(false);

  const runOptimistic = useCallback(
    async <TResult,>(
      optimisticUpdate: (current: TState) => TState,
      request: () => Promise<TResult>,
      options?: UseOptimisticActionOptions<TState, TResult>,
    ): Promise<TResult | undefined> => {
      const previous = state;
      setState(optimisticUpdate(previous));
      setIsPending(true);
      try {
        const result = await request();
        options?.onSuccess?.(result);
        return result;
      } catch (error) {
        setState(previous);
        options?.onError?.(error, previous);
        return undefined;
      } finally {
        setIsPending(false);
      }
    },
    [state],
  );

  return { state, setState, isPending, runOptimistic };
}
