/**
 * Mock Notifications API. Replace each body with the real call; the shapes and
 * error semantics are what the screens rely on. The server owns read/unread
 * state and the delivery preferences.
 */
import { DEFAULT_NOTIFICATION_SETTINGS, MOCK_NOTIFICATIONS, MOCK_SETUP_NOTIFICATIONS } from './mocks';
import type { NotificationsScenario } from './devScenario';
import type { Notification, NotificationCategory, NotificationSettings } from './types';

const delay = (ms = 600) => new Promise<void>(resolve => setTimeout(resolve, ms));

export type NotificationsQuery = {
  filter: 'all' | NotificationCategory;
};

export async function fetchNotifications(
  scenario: NotificationsScenario,
  query: NotificationsQuery,
): Promise<Notification[]> {
  await delay(500);
  const source =
    scenario === 'empty' ? [] : scenario === 'setup' ? MOCK_SETUP_NOTIFICATIONS : MOCK_NOTIFICATIONS;
  const filtered =
    query.filter === 'all' ? source : source.filter(n => n.category === query.filter);
  // Newest first — the list groups these into Today / Yesterday / …
  return [...filtered].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
}

/** Marks one notification read; returns the updated row. */
export async function markNotificationRead(id: string): Promise<{ id: string }> {
  await delay(200);
  return { id };
}

/** Marks every notification read ("Mark all read" — 9.1). */
export async function markAllNotificationsRead(): Promise<void> {
  await delay(300);
}

export async function fetchNotificationSettings(): Promise<NotificationSettings> {
  await delay(300);
  return { ...DEFAULT_NOTIFICATION_SETTINGS };
}

export async function saveNotificationSettings(patch: Partial<NotificationSettings>): Promise<NotificationSettings> {
  await delay(300);
  return { ...DEFAULT_NOTIFICATION_SETTINGS, ...patch };
}
