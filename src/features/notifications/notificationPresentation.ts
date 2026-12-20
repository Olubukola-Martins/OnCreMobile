import type { IconName } from '@/components/Icon';
import { formatNairaShort } from '@/lib/currency';
import type { Notification, NotificationCategory, NotificationKind } from './types';

/**
 * One place that turns a notification into words and an icon. The list (9.1),
 * the detail screens (9.3, 9.4) and the settings copy (9.5) all read from here.
 */

export const CATEGORY_LABEL: Record<NotificationCategory, string> = {
  money: 'Money',
  cases: 'Cases',
  credit: 'Credit',
  security: 'Security',
};

/** Unread categories read differently in the empty/filter chrome. */
export const CATEGORY_ICON: Record<NotificationCategory, IconName> = {
  money: 'wallet',
  cases: 'file-text',
  credit: 'store',
  security: 'shield-check',
};

/**
 * Icon shown on a notification row (9.1 dev note: notifications are a light line
 * with no icons, so the row's leading icon is derived from its kind, not stored).
 */
export function notificationIcon(notification: Notification): IconName {
  return KIND_ICON[notification.kind] ?? CATEGORY_ICON[notification.category];
}

const KIND_ICON: Record<NotificationKind, IconName> = {
  wallet_ready: 'check-circle',
  tier_upgraded: 'check-circle',
  bvn_verified: 'shield-check',
  finish_wallet_setup: 'clock',
  selfie_check_failed: 'alert-triangle',
  payment_received: 'arrow-down',
  payment_held: 'clock',
  payment_arrived: 'arrow-down',
  credit_due_soon: 'clock',
  credit_repaid: 'arrow-down',
  dispute_raised: 'alert-triangle',
  dispute_resolved: 'check-circle',
  payout_account_changed: 'shield-check',
  sign_in_new_device: 'smartphone',
};

/** Large amount shown on the detail header (9.3, 9.4). */
export function notificationAmount(notification: Notification): string | null {
  return notification.amountKobo === undefined ? null : formatNairaShort(notification.amountKobo);
}

/**
 * Small line above the amount on a receipt header, e.g. "Chidi Stores paid"
 * (9.3, 9.4) — the payer's name, not the full list title.
 */
export function notificationCaption(notification: Notification): string | undefined {
  return notification.receipt ? `${notification.receipt.payerName} paid` : undefined;
}

/** Status line under the amount on the detail screen. */
export function notificationStatus(notification: Notification): { label: string; tone: DetailTone } | null {
  if (!notification.statusLine) {
    return null;
  }
  return { label: notification.statusLine, tone: notification.kind === 'payment_held' ? 'warning' : 'default' };
}

export type DetailTone = 'default' | 'success' | 'warning' | 'error';
