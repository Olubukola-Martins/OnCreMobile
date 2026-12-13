import { useRef, useState } from 'react';
import type { RefreshControlProps } from 'react-native';

/**
 * Pull-to-refresh props that only spin while the user is actually holding the
 * gesture.
 *
 * RN's RefreshControl keys off whatever you pass as `refreshing`. If that is a
 * background refetch flag (React Query's `isRefetching`), the spinner also
 * shows when a send/withdraw invalidates the cache behind a pushed screen —
 * and iOS then leaves it stuck on screen after the screen is shown again.
 *
 * So we only tie it to the gesture, and hand the *real* work to onChange: a
 * refetch ending elsewhere stops the spinner, and a screen that unmounts and
 * remounts (after Done) starts from `false` again.
 */
export function usePullToRefresh(refetch: () => void): {
  refreshControl: Pick<RefreshControlProps, 'refreshing' | 'onRefresh'>;
  pullRefreshing: boolean;
} {
  const [pullRefreshing, setPullRefreshing] = useState(false);
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  const onRefresh = () => {
    setPullRefreshing(true);
    Promise.resolve(refetchRef.current()).finally(() => setPullRefreshing(false));
  };

  return { refreshControl: { refreshing: pullRefreshing, onRefresh }, pullRefreshing };
}
