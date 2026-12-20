/**
 * Wallet domain types (UC-W1…W5). Money is always integer kobo; signed amounts
 * are positive for money in and negative for money out. Timestamps are ISO.
 */

/** Server wallet status. `restricted` = Tier 1 (BVN not verified, 5.39). */
export type WalletStatus = 'active' | 'pending' | 'restricted' | 'frozen';

export type SetupStepStatus = 'not_started' | 'incomplete' | 'pending' | 'done';

export type WalletSetup = {
  bvn: SetupStepStatus;
  walletCreation: SetupStepStatus;
};

export type PagaAccount = {
  /** 10-digit static Paga account number (= Wallet ID). */
  accountNumber: string;
  bankName: string;
  /** Registered business name from KYC. */
  accountName: string;
};

export type WalletSummary = {
  status: WalletStatus;
  /** Spendable balance; never includes held money. */
  availableKobo: number;
  onHoldKobo: number;
  /** When Paga last answered. */
  balanceAsOf: string;
  /** Missing while pending/restricted. */
  account: PagaAccount | null;
  /** Present when restricted (status rows on 5.39). */
  setup: WalletSetup | null;
  /** Latest entries, newest first (RECENT_ACTIVITY_COUNT). */
  recent: WalletEntry[];
};

// ---- Ledger entries -------------------------------------------------------

type EntryBase = {
  id: string;
  occurredAt: string;
  /** Signed: + in, − out. */
  amountKobo: number;
  reference: string;
};

export type RecoveryPaymentEntry = EntryBase & {
  kind: 'recovery_payment';
  payerName: string;
  caseId: string;
  /** Gross amount the debtor paid. */
  paidKobo: number;
  commissionRatePct: number;
  commissionKobo: number;
  /** What commission was charged on, when not the full payment (overpaid). */
  commissionBaseKobo?: number;
  /** What reached the wallet after commission. */
  netKobo: number;
  /** Balance left on the case after this payment. */
  stillOwedKobo: number;
  /** Set when the debtor paid more than owed (5.10c). */
  owedKobo?: number;
  heldKobo?: number;
};

export type CommissionEntry = EntryBase & {
  kind: 'commission';
  caseId: string;
  ratePct: number;
  relatedEntryId: string;
};

export type TransferOutEntry = EntryBase & {
  kind: 'transfer_out';
  counterpartyName: string;
  counterpartyAccount: string;
  note?: string;
  feeKobo: number;
};

export type TransferInEntry = EntryBase & {
  kind: 'transfer_in';
  counterpartyName: string;
  counterpartyBank: string;
  feeKobo: number;
};

export type WithdrawalStatus = 'processing' | 'paid' | 'failed';

export type WithdrawalEntry = EntryBase & {
  kind: 'withdrawal';
  bankName: string;
  accountLast4: string;
  accountName: string;
  feeKobo: number;
  status: WithdrawalStatus;
  requestedAt: string;
  paidAt?: string;
};

export type MoneyReturnedEntry = EntryBase & {
  kind: 'money_returned';
  bankName: string;
  accountLast4: string;
  originalEntryId: string;
};

export type CreditRepaymentEntry = EntryBase & {
  kind: 'credit_repayment';
  payerName: string;
  tradeCreditId: string;
  principalKobo: number;
  interestKobo: number;
};

export type ReversalEntry = EntryBase & {
  kind: 'reversal';
  caseId: string;
  originalPayerName: string;
  originalAmountKobo: number;
  commissionReturnedKobo: number;
};

export type HeldPaymentEntry = EntryBase & {
  kind: 'held_payment';
  holdId: string;
  payerName: string;
  caseId?: string;
};

export type WalletEntry =
  | RecoveryPaymentEntry
  | CommissionEntry
  | TransferOutEntry
  | TransferInEntry
  | WithdrawalEntry
  | MoneyReturnedEntry
  | CreditRepaymentEntry
  | ReversalEntry
  | HeldPaymentEntry;

export type EntryKind = WalletEntry['kind'];

export type ActivityFilter = 'all' | 'in' | 'out' | 'commission' | 'on_hold';

// ---- Holds (UC-W5) --------------------------------------------------------

export type HoldReason = 'debt_dispute' | 'unmatched' | 'overpaid' | 'frozen';

export type Hold = {
  id: string;
  reason: HoldReason;
  payerName: string;
  /** Row subtitle, e.g. "Transfer from GTBank with no case match". */
  description: string;
  caseId?: string;
  amountKobo: number;
  heldSince: string;
  /** Placeholder until Question 6 is answered. */
  expectedRelease: string;
  reference: string;
  /** Plain-language explanation shown in the warning box on 5.14. */
  note?: string;
};

// ---- Statements ------------------------------------------------------------

export type Statement = {
  fileName: string;
  pages: number;
  entryCount: number;
  from: string;
  to: string;
  openingKobo: number;
  moneyInKobo: number;
  moneyOutKobo: number;
  closingKobo: number;
  onHoldKobo: number;
  url: string;
};

// ---- Send ------------------------------------------------------------------

export type RecipientLookupType = 'account' | 'phone';

export type Recipient = {
  name: string;
  accountNumber: string;
  /** e.g. "OnCRE wallet · Paga". */
  description: string;
};

export type SendResult = { status: 'sent'; entryId: string } | { status: 'failed' };

// ---- Withdraw ---------------------------------------------------------------

export type PayoutAccount = {
  bankName: string;
  accountLast4: string;
  accountName: string;
  /** Cooling period end (5.32). Absent or past = usable. */
  readyFrom?: string;
};

export type WithdrawResult = { status: WithdrawalStatus; entryId: string };

// ---- Auth ------------------------------------------------------------------

export type PinCheck = { ok: true } | { ok: false; attemptsLeft: number; locked: boolean };
