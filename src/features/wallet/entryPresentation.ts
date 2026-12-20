import type { IconName } from '@/components/Icon';
import { formatNairaShort } from '@/lib/currency';
import type { HoldReason, WalletEntry } from './types';

/**
 * One place that turns a ledger entry into words. The Wallet tab, Activity
 * list, entry details and push copy all read from here (UC-W2: "same words as
 * the row").
 */

export type EntryDirection = 'in' | 'out';

export function entryDirection(entry: WalletEntry): EntryDirection {
  return entry.amountKobo >= 0 ? 'in' : 'out';
}

export function entryIcon(entry: WalletEntry): IconName {
  return entryDirection(entry) === 'in' ? 'arrow-down' : 'arrow-up';
}

export function entryTitle(entry: WalletEntry): string {
  switch (entry.kind) {
    case 'recovery_payment':
      return 'Recovery payment';
    case 'commission':
      return 'OnCRE commission';
    case 'transfer_out':
      return `Sent to ${entry.counterpartyName}`;
    case 'transfer_in':
      return 'Money in';
    case 'withdrawal':
      return entry.status === 'failed' ? 'Withdrawal failed' : 'Withdrawal';
    case 'money_returned':
      return 'Money returned';
    case 'credit_repayment':
      return 'Credit repayment';
    case 'reversal':
      return 'Recovery payment reversed';
    case 'held_payment':
      return 'Payment on hold';
  }
}

export function entrySubtitle(entry: WalletEntry): string {
  switch (entry.kind) {
    case 'recovery_payment':
      return `${entry.payerName} · ${entry.caseId}`;
    case 'commission':
      return `${entry.ratePct}% of ${entry.caseId}`;
    case 'transfer_out':
      return 'Wallet transfer';
    case 'transfer_in':
      return `${entry.counterpartyName}, ${entry.counterpartyBank}`;
    case 'withdrawal':
    case 'money_returned':
      return `${entry.bankName} ••${entry.accountLast4}`;
    case 'credit_repayment':
      return `${entry.payerName} · ${entry.tradeCreditId}`;
    case 'reversal':
      return `${entry.originalPayerName} · ${entry.caseId}`;
    case 'held_payment':
      return entry.caseId ? `${entry.payerName} · ${entry.caseId}` : entry.payerName;
  }
}

/** Caption above the big amount on detail screens. */
export function entryHeadline(entry: WalletEntry): string {
  switch (entry.kind) {
    case 'recovery_payment':
      return `Recovery payment from ${entry.payerName}`;
    case 'commission':
      return `OnCRE commission on ${entry.caseId}`;
    case 'transfer_out':
      return `Sent to ${entry.counterpartyName}`;
    case 'transfer_in':
      return `Money in from ${entry.counterpartyName}`;
    case 'withdrawal':
      return `Withdrawal to ${entry.bankName} ••${entry.accountLast4}`;
    case 'money_returned':
      return `Money returned from ${entry.bankName} ••${entry.accountLast4}`;
    case 'credit_repayment':
      return `Credit repayment from ${entry.payerName}`;
    case 'reversal':
      return 'Recovery payment reversed';
    case 'held_payment':
      return `Payment from ${entry.payerName}`;
  }
}

export type EntryStatus = { label: string; tone: 'default' | 'success' | 'warning' | 'error' };

/** Status line under the big amount on detail screens. */
export function entryStatus(entry: WalletEntry): EntryStatus {
  switch (entry.kind) {
    case 'recovery_payment':
      return entry.heldKobo
        ? { label: `${formatNairaShort(entry.heldKobo)} on hold`, tone: 'warning' }
        : { label: 'Completed', tone: 'success' };
    case 'withdrawal':
      return entry.status === 'paid'
        ? { label: 'Paid', tone: 'success' }
        : entry.status === 'failed'
          ? { label: 'Failed', tone: 'error' }
          : { label: 'Processing', tone: 'default' };
    case 'transfer_in':
      return { label: 'Received', tone: 'success' };
    case 'transfer_out':
      return { label: 'Sent', tone: 'success' };
    case 'reversal':
      return { label: 'Taken back by Paga', tone: 'default' };
    case 'held_payment':
      return { label: 'On hold', tone: 'warning' };
    default:
      return { label: 'Completed', tone: 'success' };
  }
}

/** Short status shown in place of the time in list rows (held / failed). */
export function entryRowFlag(entry: WalletEntry): EntryStatus | null {
  if (entry.kind === 'held_payment') {
    return { label: 'On hold', tone: 'warning' };
  }
  if (entry.kind === 'withdrawal' && entry.status === 'failed') {
    return { label: 'Failed', tone: 'error' };
  }
  if (entry.kind === 'withdrawal' && entry.status === 'processing') {
    return { label: 'Processing', tone: 'default' };
  }
  return null;
}

export const HOLD_REASON_LABEL: Record<HoldReason, string> = {
  debt_dispute: 'Debt dispute',
  unmatched: 'Payment being checked',
  overpaid: 'Paid more than owed',
  frozen: 'Wallet frozen',
};
