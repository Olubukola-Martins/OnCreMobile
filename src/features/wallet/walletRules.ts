import type { WalletStatus } from './types';

/**
 * What the Wallet tab allows per status. Only presentation — the server
 * refuses blocked actions regardless (5.39 dev note).
 *
 *  active      everything on
 *  pending     tiles visible but disabled (5.4)
 *  frozen      money in only — Send/Withdraw disabled (5.5, UC-W5 A2)
 *  restricted  tiles hidden on the tab; elsewhere they open the blocked sheet (5.39/5.40)
 */
export type WalletCapabilities = {
  showActions: boolean;
  canFund: boolean;
  canSend: boolean;
  canWithdraw: boolean;
  /** Copy/share account number. */
  canShareAccount: boolean;
};

export function walletCapabilities(status: WalletStatus): WalletCapabilities {
  switch (status) {
    case 'active':
      return { showActions: true, canFund: true, canSend: true, canWithdraw: true, canShareAccount: true };
    case 'frozen':
      return { showActions: true, canFund: true, canSend: false, canWithdraw: false, canShareAccount: true };
    case 'pending':
      return { showActions: true, canFund: false, canSend: false, canWithdraw: false, canShareAccount: false };
    case 'restricted':
      return { showActions: false, canFund: false, canSend: false, canWithdraw: false, canShareAccount: false };
  }
}

/** Unique key per money movement so retries/double taps never pay twice (UC-W4-4). */
export function newIdempotencyKey(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
