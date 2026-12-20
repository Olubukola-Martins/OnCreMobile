/**
 * Mock ledger matching the Wallet designs (5.x). Dates are relative to "now"
 * so the Today / Yesterday / This week grouping always looks like the design.
 */
import type { Hold, PagaAccount, PayoutAccount, Recipient, WalletEntry } from './types';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** ISO time `daysAgo` days back at hh:mm local. */
function at(daysAgo: number, hh: number, mm: number): string {
  const d = new Date(Date.now() - daysAgo * DAY);
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}

export const MOCK_ACCOUNT: PagaAccount = {
  accountNumber: '1234567890',
  bankName: 'Paga',
  accountName: 'Mama Amaka Provisions',
};

export const MOCK_AVAILABLE_KOBO = 128_450_000;
/** Sum of MOCK_HOLDS — server sends this; kept consistent so 5.1 matches 5.13. */
export const MOCK_ON_HOLD_KOBO = 4_000_000;

export const MOCK_ENTRIES: WalletEntry[] = [
  {
    id: 'e-rp-0042',
    kind: 'recovery_payment',
    occurredAt: at(0, 10, 12),
    amountKobo: 1_500_000,
    reference: 'HB-20261116-0042',
    payerName: 'Chidi Stores',
    caseId: 'OC-2038',
    paidKobo: 1_500_000,
    commissionRatePct: 10,
    commissionKobo: 150_000,
    netKobo: 1_350_000,
    stillOwedKobo: 3_500_000,
  },
  {
    id: 'e-cm-0042',
    kind: 'commission',
    occurredAt: at(0, 10, 12),
    amountKobo: -150_000,
    reference: 'HB-20261116-0043',
    caseId: 'OC-2038',
    ratePct: 10,
    relatedEntryId: 'e-rp-0042',
  },
  {
    id: 'e-to-0311',
    kind: 'transfer_out',
    occurredAt: at(1, 16, 40),
    amountKobo: -2_000_000,
    reference: 'HB-20261115-0311',
    counterpartyName: 'Chuks Foods Ltd',
    counterpartyAccount: '2045118930',
    note: 'Invoice 0412',
    feeKobo: 0,
  },
  {
    id: 'e-ti-0102',
    kind: 'transfer_in',
    occurredAt: at(1, 9, 15),
    amountKobo: 5_000_000,
    reference: 'HB-20261115-0102',
    counterpartyName: 'Amaka Okonkwo',
    counterpartyBank: 'GTBank',
    feeKobo: 0,
  },
  {
    id: 'e-hp-0377',
    kind: 'held_payment',
    occurredAt: at(1, 11, 20),
    amountKobo: 2_500_000,
    reference: 'HB-20261112-0377',
    holdId: 'h-0377',
    payerName: 'Emeka Ventures',
    caseId: 'OC-2021',
  },
  {
    id: 'e-wd-0931',
    kind: 'withdrawal',
    occurredAt: at(3, 14, 2),
    amountKobo: -10_000_000,
    reference: 'HB-20261110-0931',
    bankName: 'Access Bank',
    accountLast4: '4521',
    accountName: 'Mama Amaka Provisions',
    feeKobo: 5_000,
    status: 'paid',
    requestedAt: at(3, 14, 2),
    paidAt: at(3, 14, 5),
  },
  {
    id: 'e-cr-0188',
    kind: 'credit_repayment',
    occurredAt: at(4, 8, 40),
    amountKobo: 5_175_000,
    reference: 'HB-20261115-0188',
    payerName: 'Ada Mart',
    tradeCreditId: 'TC-0112',
    principalKobo: 5_000_000,
    interestKobo: 175_000,
  },
  {
    id: 'e-to-0201',
    kind: 'transfer_out',
    occurredAt: at(9, 12, 30),
    amountKobo: -1_155_000,
    reference: 'HB-20261107-0201',
    counterpartyName: 'Bright Stationers',
    counterpartyAccount: '3011457720',
    feeKobo: 0,
  },
  {
    id: 'e-rp-0117',
    kind: 'recovery_payment',
    occurredAt: at(10, 14, 5),
    amountKobo: 3_500_000,
    reference: 'HB-20261120-0117',
    payerName: 'Chidi Stores',
    caseId: 'OC-2038',
    paidKobo: 3_500_000,
    commissionRatePct: 10,
    commissionKobo: 350_000,
    netKobo: 3_150_000,
    stillOwedKobo: 0,
  },
  {
    id: 'e-rp-0063',
    kind: 'recovery_payment',
    occurredAt: at(11, 11, 30),
    amountKobo: 5_000_000,
    reference: 'HB-20261121-0063',
    payerName: 'Kola Supermarket',
    caseId: 'OC-2051',
    paidKobo: 5_000_000,
    commissionRatePct: 10,
    commissionKobo: 400_000,
    commissionBaseKobo: 4_000_000,
    netKobo: 3_600_000,
    stillOwedKobo: 0,
    owedKobo: 4_000_000,
    heldKobo: 1_000_000,
  },
  {
    id: 'e-rv-0007',
    kind: 'reversal',
    occurredAt: at(12, 9, 40),
    amountKobo: -1_800_000,
    reference: 'HB-20261119-0007',
    caseId: 'OC-2047',
    originalPayerName: 'Musa Traders',
    originalAmountKobo: 2_000_000,
    commissionReturnedKobo: 200_000,
  },
  {
    id: 'e-wd-0880',
    kind: 'withdrawal',
    occurredAt: at(13, 10, 0),
    amountKobo: -2_000_000,
    reference: 'HB-20261105-0880',
    bankName: 'Access Bank',
    accountLast4: '4521',
    accountName: 'Mama Amaka Provisions',
    feeKobo: 0,
    status: 'failed',
    requestedAt: at(13, 10, 0),
  },
  {
    id: 'e-mr-0880',
    kind: 'money_returned',
    occurredAt: at(13, 10, 6),
    amountKobo: 2_000_000,
    reference: 'HB-20261105-0881',
    bankName: 'Access Bank',
    accountLast4: '4521',
    originalEntryId: 'e-wd-0880',
  },
];

export const MOCK_HOLDS: Hold[] = [
  {
    id: 'h-0377',
    reason: 'debt_dispute',
    payerName: 'Emeka Ventures',
    description: 'Emeka Ventures · OC-2021',
    caseId: 'OC-2021',
    amountKobo: 2_500_000,
    heldSince: at(4, 11, 20),
    expectedRelease: 'When the dispute is settled',
    reference: 'HB-20261112-0377',
    note: "Emeka Ventures says this debt isn't owed. OnCRE is reviewing it and will tell you the outcome.",
  },
  {
    id: 'h-0412',
    reason: 'unmatched',
    payerName: 'GTBank transfer',
    description: 'Transfer from GTBank with no case match',
    amountKobo: 500_000,
    heldSince: at(0, 8, 5),
    expectedRelease: 'When we match it to a case',
    reference: 'HB-20261116-0412',
    note: "We couldn't match this transfer to one of your cases. OnCRE staff are checking it.",
  },
  {
    // 5.10c dev note: overpayment "also shows in On hold (5.13) with this reason".
    id: 'h-0063',
    reason: 'overpaid',
    payerName: 'Kola Supermarket',
    description: 'Kola Supermarket · OC-2051',
    caseId: 'OC-2051',
    amountKobo: 1_000_000,
    heldSince: at(11, 11, 30),
    expectedRelease: 'When OnCRE staff decide',
    reference: 'HB-20261121-0063',
    note: 'Kola Supermarket paid more than they owed. OnCRE staff will decide whether to return the extra to them or release it to you.',
  },
];

export const MOCK_RECIPIENTS: Recipient[] = [
  { name: 'Chuks Foods Ltd', accountNumber: '2045118930', description: 'OnCRE wallet · Paga' },
  { name: 'Bright Stationers', accountNumber: '3011457720', description: 'OnCRE wallet · Paga' },
];

/** Phone → wallet lookups for the "Phone number" tab. */
export const MOCK_PHONE_DIRECTORY: Record<string, Recipient> = {
  '8031234417': MOCK_RECIPIENTS[0]!,
  '8059876543': MOCK_RECIPIENTS[1]!,
};

export const MOCK_PAYOUT: PayoutAccount = {
  bankName: 'Access Bank',
  accountLast4: '4521',
  accountName: 'Mama Amaka Provisions',
};

/** Masked phone the withdrawal SMS goes to (5.35). */
export const MOCK_OWNER_PHONE_MASKED = '0803 ••• 4417';

/** Any PIN except this one is "wrong" in the mock — easy to demo lockout. */
export const MOCK_PIN = '1234';
export const MOCK_SMS_CODE = '481920';
