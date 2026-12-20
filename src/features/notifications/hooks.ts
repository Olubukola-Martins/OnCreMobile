import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/session';
import {
  fetchNotificationSettings,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  saveNotificationSettings,
  type NotificationsQuery,
} from './api';
import { useNotificationsDevStore } from './devScenario';
import type { Notification, NotificationSettings } from './types';

/** Query keys in one place; scoped by business like every other feature. */
export const notificationsKeys = {
  all: (businessId: string) => ['notifications', businessId] as const,
  feed: (businessId: string, scenario: string, q: NotificationsQuery) =>
    ['notifications', businessId, 'feed', scenario, q] as const,
  settings: (businessId: string) => ['notifications', businessId, 'settings'] as const,
};

const useBusinessId = () => useSessionStore(s => s.activeBusinessId);

/**
 * UI state for the Notifications screen — mirrors Home/Wallet's `View` union so
 * the screen switches only on `kind`.
 */
export type NotificationsView =
  | { kind: 'loading' }
  | { kind: 'error'; retry: () => void }
  | { kind: 'ready'; data: Notification[] };

export function useNotifications(query: NotificationsQuery) {
  const businessId = useBusinessId();
  const scenario = useNotificationsDevStore(s => s.scenario);

  const result = useQuery({
    queryKey: notificationsKeys.feed(businessId, scenario, query),
    queryFn: () => fetchNotifications(scenario, query),
  });

  const retry = () => {
    result.refetch();
  };

  let view: NotificationsView;
  if (result.isPending) {
    view = { kind: 'loading' };
  } else if (result.isError) {
    view = { kind: 'error', retry };
  } else {
    view = { kind: 'ready', data: result.data };
  }

  return { view, data: result.data ?? [], refetch: retry, isRefetching: result.isRefetching };
}

/** How many unread rows exist, for the Home bell dot (9.1 dev note). */
export function useUnreadNotificationCount(): number {
  const businessId = useBusinessId();
  const scenario = useNotificationsDevStore(s => s.scenario);
  const { data } = useQuery({
    queryKey: notificationsKeys.feed(businessId, scenario, { filter: 'all' }),
    queryFn: () => fetchNotifications(scenario, { filter: 'all' }),
  });
  return (data ?? []).filter(n => !n.read).length;
}

export function useNotificationSettings() {
  const businessId = useBusinessId();
  return useQuery({
    queryKey: notificationsKeys.settings(businessId),
    queryFn: fetchNotificationSettings,
  });
}

/** Flip one read flag in the cached feed (used by the detail screen). */
export function useMarkNotificationRead() {
  const businessId = useBusinessId();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: (_res, id) => {
      // Patch every cached feed page so the red dot clears immediately.
      client.setQueriesData<Notification[]>(
        { queryKey: ['notifications', businessId, 'feed'] },
        old => (old ?? []).map(n => (n.id === id ? { ...n, read: true } : n)),
      );
    },
  });
}

export function useMarkAllNotificationsRead() {
  const businessId = useBusinessId();
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => {
      client.setQueriesData<Notification[]>(
        { queryKey: ['notifications', businessId, 'feed'] },
        old => (old ?? []).map(n => ({ ...n, read: true })),
      );
    },
  });
}

/** Optimistic toggle for the settings switches (9.5). */
export function useSaveNotificationSettings() {
  const businessId = useBusinessId();
  const client = useQueryClient();
  const key = notificationsKeys.settings(businessId);

  return useMutation({
    mutationFn: (patch: Partial<NotificationSettings>) => saveNotificationSettings(patch),
    onMutate: async patch => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<NotificationSettings>(key);
      client.setQueryData<NotificationSettings>(key, old => ({ ...(old ?? {}), ...patch }) as NotificationSettings);
      return { previous };
    },
    onError: (_err, _patch, context) => {
      if (context?.previous) {
        client.setQueryData(key, context.previous);
      }
    },
    onSettled: () => {
      client.invalidateQueries({ queryKey: key });
    },
  });
}
