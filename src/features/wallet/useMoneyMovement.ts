import { useEffect, useRef, useState } from 'react';
import { usePreventRemove } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/session';
import { SEND_SLOW_MS } from './constants';
import { walletKeys } from './hooks';
import { newIdempotencyKey } from './walletRules';

/**
 * Runs one money movement when the screen mounts (UC-W4-4):
 *  - one idempotency key per attempt, so a retry/double tap never pays twice;
 *  - no back or close while it runs;
 *  - `slow` flips true after SEND_SLOW_MS so the screen can say "Still working";
 *  - wallet queries are refreshed once it settles.
 */
export function useMoneyMovement<T>(prefix: string, run: (idempotencyKey: string) => Promise<T>) {
  const client = useQueryClient();
  const businessId = useSessionStore(s => s.activeBusinessId);
  // One key per mounted attempt; "Try again" re-enters the flow, which mounts a new one.
  const keyRef = useRef(newIdempotencyKey(prefix));
  const [slow, setSlow] = useState(false);

  const mutation = useMutation({
    mutationFn: () => run(keyRef.current),
    onSettled: () => client.invalidateQueries({ queryKey: walletKeys.all(businessId) }),
  });

  const { mutate } = mutation;
  useEffect(() => {
    mutate();
  }, [mutate]);

  useEffect(() => {
    if (!mutation.isPending) {
      setSlow(false);
      return;
    }
    const timer = setTimeout(() => setSlow(true), SEND_SLOW_MS);
    return () => clearTimeout(timer);
  }, [mutation.isPending]);

  usePreventRemove(mutation.isPending, () => {});

  return { ...mutation, slow };
}
