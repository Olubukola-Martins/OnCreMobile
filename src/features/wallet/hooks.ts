import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/session';
import {
  createStatement,
  fetchActivity,
  fetchEntry,
  fetchHold,
  fetchHolds,
  fetchPayoutAccount,
  fetchRecentRecipients,
  fetchWalletSummary,
  type ActivityQuery,
} from './api';
import { useWalletDevStore } from './devScenario';
import type { WalletSummary } from './types';

/** Query keys in one place so invalidation after send/withdraw stays in sync. */
export const walletKeys = {
  all: (businessId: string) => ['wallet', businessId] as const,
  summary: (businessId: string, scenario: string) => ['wallet', businessId, 'summary', scenario] as const,
  activity: (businessId: string, q: ActivityQuery) => ['wallet', businessId, 'activity', q] as const,
  entry: (businessId: string, id: string) => ['wallet', businessId, 'entry', id] as const,
  holds: (businessId: string) => ['wallet', businessId, 'holds'] as const,
  hold: (businessId: string, id: string) => ['wallet', businessId, 'hold', id] as const,
  recipients: (businessId: string) => ['wallet', businessId, 'recipients'] as const,
  payout: (businessId: string, scenario: string) => ['wallet', businessId, 'payout', scenario] as const,
  statement: (businessId: string, from: string, to: string) => ['wallet', businessId, 'statement', from, to] as const,
};

/**
 * UI state for the Wallet tab — mirrors Home's `HomeView`. Status variants
 * (pending / restricted / frozen / empty) live on `data`, not on `kind`.
 */
export type WalletView =
  | { kind: 'loading' }
  | { kind: 'error'; retry: () => void }
  | { kind: 'stale'; data: WalletSummary; retry: () => void }
  | { kind: 'ready'; data: WalletSummary };

const useBusinessId = () => useSessionStore(s => s.activeBusinessId);

export function useWalletSummary() {
  const businessId = useBusinessId();
  const scenario = useWalletDevStore(s => s.scenario);

  const query = useQuery({
    queryKey: walletKeys.summary(businessId, scenario),
    queryFn: () => fetchWalletSummary(scenario),
  });

  const refetch = () => { query.refetch(); };

  let view: WalletView;
  if (query.isPending) {
    view = { kind: 'loading' };
  } else if (query.isError) {
    view = { kind: 'error', retry: refetch };
  } else if (scenario === 'stale') {
    view = { kind: 'stale', data: query.data, retry: refetch };
  } else {
    view = { kind: 'ready', data: query.data };
  }

  return { view, data: query.data, refetch, isRefetching: query.isRefetching };
}

export function useActivity(q: ActivityQuery) {
  const businessId = useBusinessId();
  return useInfiniteQuery({
    queryKey: walletKeys.activity(businessId, q),
    queryFn: ({ pageParam }) => fetchActivity(q, pageParam),
    initialPageParam: 0,
    getNextPageParam: last => last.nextCursor ?? undefined,
  });
}

export function useEntry(id: string) {
  const businessId = useBusinessId();
  return useQuery({ queryKey: walletKeys.entry(businessId, id), queryFn: () => fetchEntry(id) });
}

export function useHolds() {
  const businessId = useBusinessId();
  return useQuery({ queryKey: walletKeys.holds(businessId), queryFn: fetchHolds });
}

export function useHold(id: string) {
  const businessId = useBusinessId();
  return useQuery({ queryKey: walletKeys.hold(businessId, id), queryFn: () => fetchHold(id) });
}

export function useRecentRecipients() {
  const businessId = useBusinessId();
  return useQuery({ queryKey: walletKeys.recipients(businessId), queryFn: fetchRecentRecipients });
}

export function usePayoutAccount() {
  const businessId = useBusinessId();
  const payout = useWalletDevStore(s => s.payout);
  return useQuery({ queryKey: walletKeys.payout(businessId, payout), queryFn: fetchPayoutAccount });
}

/** Builds the PDF on the server and seeds the cache read by the Ready screen. */
export function useCreateStatement() {
  const businessId = useBusinessId();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (range: { from: string; to: string }) => createStatement(range.from, range.to),
    onSuccess: (statement, range) =>
      client.setQueryData(walletKeys.statement(businessId, range.from, range.to), statement),
  });
}

export function useStatement(from: string, to: string) {
  const businessId = useBusinessId();
  return useQuery({
    queryKey: walletKeys.statement(businessId, from, to),
    queryFn: () => createStatement(from, to),
    staleTime: Infinity,
  });
}
