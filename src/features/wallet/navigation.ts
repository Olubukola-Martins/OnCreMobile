import type { ActivityFilter } from './types';

/**
 * Wallet routes, pushed on the root stack (no tab bar). Params are plain
 * serialisable values; money is kobo, dates are local "YYYY-MM-DD".
 */
export type WalletStackParamList = {
  WalletActivity: { filter?: ActivityFilter } | undefined;
  WalletEntry: { entryId: string };
  WalletOnHold: undefined;
  WalletHold: { holdId: string };
  WalletStatement: { from?: string; to?: string } | undefined;
  WalletStatementReady: { from: string; to: string };
  WalletAddMoney: undefined;

  SendRecipient: undefined;
  SendAmount: { recipientName: string; accountNumber: string };
  SendPin: { recipientName: string; accountNumber: string; amountKobo: number; note?: string };
  SendResult: { recipientName: string; accountNumber: string; amountKobo: number; note?: string };

  WithdrawAmount: undefined;
  WithdrawPin: { amountKobo: number };
  WithdrawSms: { amountKobo: number };
  WithdrawResult: { amountKobo: number };
};
