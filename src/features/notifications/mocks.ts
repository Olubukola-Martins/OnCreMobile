/**
 * Mock notifications matching the design (9.1 / 9.3 / 9.4 / 9.5). Dates are
 * relative to "now" so the Today / Yesterday grouping always looks like the
 * design. Replace with a real feed later.
 */
import type { Notification, NotificationSettings } from './types';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** ISO time `daysAgo` days back at hh:mm local. */
function at(daysAgo: number, hh: number, mm: number): string {
  const d = new Date(Date.now() - daysAgo * DAY);
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n-rp-0042',
    kind: 'payment_received',
    category: 'money',
    title: `Chidi Stores paid ${'\u20A6'}45,000`,
    body: '\u20A645,000 added to your wallet',
    occurredAt: at(0, 9, 14),
    read: false,
    counterparty: 'Chidi Stores',
    amountKobo: 4_500_000,
    statusLine: 'Today, 9:14 AM',
    target: { type: 'wallet_entry', entryId: 'e-rp-0042' },
    receipt: {
      paidKobo: 4_500_000,
      commissionKobo: 450_000,
      addedKobo: 4_050_000,
      payerName: 'Chidi Stores',
      method: 'Bank transfer',
      stillOwedKobo: 7_500_000,
      reference: 'OCR-0142-0915',
    },
  },
  {
    id: 'n-hp-0377',
    kind: 'payment_held',
    category: 'money',
    title: 'Bola Foods disputes the amount',
    body: 'Send your invoice by 5 PM today',
    occurredAt: at(0, 8, 15),
    read: false,
    amountKobo: 3_000_000,
    statusLine: 'Held while the dispute is checked',
    target: { type: 'wallet_hold', holdId: 'h-0377' },
    heldReason:
      "We'll release it once the dispute is settled. The money stays in your wallet but can't be withdrawn.",
    receipt: {
      paidKobo: 3_000_000,
      commissionKobo: 300_000,
      // 9.4 shows the net the user receives once the dispute clears.
      addedKobo: 2_700_000,
      payerName: 'Bola Foods',
      method: 'Bank transfer',
      stillOwedKobo: 0,
      reference: 'OCR-0142-0915',
    },
  },
  {
    id: 'n-cr-0188',
    kind: 'credit_repaid',
    category: 'credit',
    title: `Ada Mart repaid ${'\u20A6'}5,175`,
    body: 'Credit paid in full',
    occurredAt: at(1, 16, 40),
    read: true,
    counterparty: 'Ada Mart',
    target: { type: 'credit', tradeCreditId: 'TC-0112' },
  },
  {
    id: 'n-cd-0102',
    kind: 'credit_due_soon',
    category: 'credit',
    title: 'Credit due in 3 days',
    body: 'Emeka Ventures owes \u20A650,000 on 19 Nov',
    occurredAt: at(1, 10, 0),
    read: true,
    target: { type: 'credit', tradeCreditId: 'TC-0102' },
  },
  {
    id: 'n-pa-0007',
    kind: 'payout_account_changed',
    category: 'money',
    title: 'Payout account changed',
    body: 'GTBank \u2022\u2022\u2022\u20224521 added. Not you? Call us',
    occurredAt: at(15, 13, 0),
    read: true,
    target: { type: 'settings' },
  },
  {
    id: 'n-sd-0011',
    kind: 'dispute_raised',
    category: 'cases',
    title: 'Emeka Ventures disputes a payment',
    body: 'A \u20A625,000 payment is now held while we check it',
    occurredAt: at(1, 11, 20),
    read: true,
    target: { type: 'case', caseId: 'OC-2021' },
  },
];

/** Onboarding-style notifications (9.1a) — shown for a freshly-set-up wallet. */
export const MOCK_SETUP_NOTIFICATIONS: Notification[] = [
  {
    id: 'n-su-0001',
    kind: 'wallet_ready',
    category: 'money',
    title: 'Your wallet is ready',
    body: 'You now have full access to wallet activities',
    occurredAt: at(0, 9, 14),
    read: false,
  },
  {
    id: 'n-su-0002',
    kind: 'tier_upgraded',
    category: 'money',
    title: "You're now on Tier 2",
    body: 'Your account has been upgraded',
    occurredAt: at(0, 9, 14),
    read: false,
  },
  {
    id: 'n-su-0003',
    kind: 'bvn_verified',
    category: 'security',
    title: 'Your BVN is verified',
    body: "We're creating your OnCRE wallet",
    occurredAt: at(0, 9, 2),
    read: true,
  },
  {
    id: 'n-su-0004',
    kind: 'finish_wallet_setup',
    category: 'security',
    title: 'Finish your wallet setup',
    body: 'Complete wallet setup to unlock payments',
    occurredAt: at(1, 6, 0),
    read: true,
  },
  {
    id: 'n-su-0005',
    kind: 'selfie_check_failed',
    category: 'security',
    title: "Selfie check didn't pass",
    body: 'Try again, or contact support',
    occurredAt: at(1, 5, 41),
    read: true,
  },
];

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  caseUpdates: true,
  creditReminders: true,
  tipsAndNews: false,
  smsCaseUpdates: false,
  smsCreditReminders: false,
};
