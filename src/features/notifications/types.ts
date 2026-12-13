/**
 * Notifications domain types (design 9.x). A notification is a *light* line
 * (one line, bold where it matters, no icons) that opens the real thing — the
 * case, the credit, the wallet entry or the security log (9.1 dev note).
 *
 * Money is integer kobo; timestamps are ISO.
 */

export type NotificationCategory = 'money' | 'cases' | 'credit' | 'security';

export const NOTIFICATION_CATEGORIES: NotificationCategory[] = ['money', 'cases', 'credit', 'security'];

/** Delivery + reminder preferences (9.5). Money and Security are always on. */
export type NotificationSettings = {
  /** Push toggles (design 9.5). `'always_on'` rows render a lock instead. */
  caseUpdates: boolean;
  creditReminders: boolean;
  tipsAndNews: boolean;
  /** SMS toggles, same shape. */
  smsCaseUpdates: boolean;
  smsCreditReminders: boolean;
};

/** Open shapes for the empty inbox (9.2). */
export type NotificationKind =
  | 'wallet_ready'
  | 'tier_upgraded'
  | 'bvn_verified'
  | 'finish_wallet_setup'
  | 'selfie_check_failed'
  | 'payment_received'
  | 'payment_held'
  | 'payment_arrived'
  | 'credit_due_soon'
  | 'credit_repaid'
  | 'dispute_raised'
  | 'dispute_resolved'
  | 'payout_account_changed'
  | 'sign_in_new_device';

type NotificationBase = {
  id: string;
  kind: NotificationKind;
  category: NotificationCategory;
  /** Bold top line, e.g. "Chidi Stores paid ₦45,000". */
  title: string;
  /** Plain second line, e.g. "₦45,000 added to your wallet". */
  body: string;
  occurredAt: string;
  read: boolean;
};

/** Row that opens the money entry, case, credit or security log it is about. */
export type NotificationTarget =
  | { type: 'wallet_entry'; entryId: string }
  | { type: 'wallet_hold'; holdId: string }
  | { type: 'case'; caseId: string }
  | { type: 'credit'; tradeCreditId: string }
  | { type: 'settings' };

/**
 * Payment-received / payment-held detail (9.3, 9.4). Present only for the two
 * money kinds that carry a receipt the user can open and share.
 */
export type PaymentReceipt = {
  /** Gross amount the payer paid, kobo. */
  paidKobo: number;
  /** OnCRE commission taken off the payment, kobo. */
  commissionKobo: number;
  /** What landed in the wallet after commission, kobo. */
  addedKobo: number;
  payerName: string;
  /** "How the payment arrived", e.g. "Bank transfer". */
  method: string;
  /** Balance left on the case, kobo. 0 = settled. */
  stillOwedKobo: number;
  reference: string;
};

export type Notification = NotificationBase & {
  target?: NotificationTarget;
  /**
   * Who the notice is about (payer, retailer, debtor …). When set the row shows
   * their initials instead of a glyph (9.1 — "CS", "AM" in the design).
   */
  counterparty?: string;
  /** Amount shown large in the detail header, kobo. */
  amountKobo?: number;
  /** Plain status line, e.g. "Held while the dispute is checked". */
  statusLine?: string;
  /** Longer explanation on the detail screen (not in the list). */
  detail?: string;
  /** Present on payment_received / payment_arrived. */
  receipt?: PaymentReceipt;
  /** Present on payment_held (9.4) — where the money is while held. */
  heldReason?: string;
};

export type NotificationFilter = 'all' | NotificationCategory;
