/**
 * Mock Wallet API. Replace each function body with the real call; the shapes
 * and error semantics are what the screens rely on. The server (Paga ledger)
 * is the source of truth — nothing here is ever summed on the phone except to
 * fake responses.
 */
import { fromISODate } from '@/lib/dates';
import { ACTIVITY_PAGE_SIZE, PIN_MAX_ATTEMPTS, RECENT_ACTIVITY_COUNT } from './constants';
import { walletDev, type WalletScenario } from './devScenario';
import {
  MOCK_ACCOUNT,
  MOCK_AVAILABLE_KOBO,
  MOCK_ENTRIES,
  MOCK_HOLDS,
  MOCK_ON_HOLD_KOBO,
  MOCK_PAYOUT,
  MOCK_PHONE_DIRECTORY,
  MOCK_PIN,
  MOCK_RECIPIENTS,
  MOCK_SMS_CODE,
} from './mocks';
import type {
  ActivityFilter,
  Hold,
  PayoutAccount,
  PinCheck,
  Recipient,
  RecipientLookupType,
  SendResult,
  Statement,
  WalletEntry,
  WalletSummary,
  WithdrawResult,
} from './types';
import { entryDirection } from './entryPresentation';

const delay = (ms = 700) => new Promise<void>(resolve => setTimeout(resolve, ms));

export class StaleBalanceError extends Error {}

// ---- Summary ----------------------------------------------------------------

export async function fetchWalletSummary(scenario: WalletScenario): Promise<WalletSummary> {
  await delay();
  const asOf = new Date();

  switch (scenario) {
    case 'pending':
      return {
        status: 'pending',
        availableKobo: 0,
        onHoldKobo: 0,
        balanceAsOf: asOf.toISOString(),
        account: null,
        setup: null,
        recent: [],
      };
    case 'restricted':
      return {
        status: 'restricted',
        availableKobo: 0,
        onHoldKobo: 0,
        balanceAsOf: asOf.toISOString(),
        account: null,
        setup: { bvn: 'incomplete', walletCreation: 'not_started' },
        recent: [],
      };
    case 'empty':
      return {
        status: 'active',
        availableKobo: 0,
        onHoldKobo: 0,
        balanceAsOf: asOf.toISOString(),
        account: MOCK_ACCOUNT,
        setup: null,
        recent: [],
      };
    default: {
      // 'stale' returns the last known balance with an older timestamp; the
      // hook marks the view stale (UC-W1 A1).
      if (scenario === 'stale') {
        asOf.setHours(10, 5, 0, 0);
      }
      return {
        status: scenario === 'frozen' ? 'frozen' : 'active',
        availableKobo: MOCK_AVAILABLE_KOBO,
        onHoldKobo: MOCK_ON_HOLD_KOBO,
        balanceAsOf: asOf.toISOString(),
        account: MOCK_ACCOUNT,
        setup: null,
        recent: MOCK_ENTRIES.filter(e => e.kind !== 'held_payment').slice(0, RECENT_ACTIVITY_COUNT),
      };
    }
  }
}

// ---- Activity -----------------------------------------------------------------

export type ActivityQuery = {
  filter: ActivityFilter;
  /** "YYYY-MM-DD" local, inclusive. */
  from: string;
  to: string;
};

export type ActivityPage = { entries: WalletEntry[]; nextCursor: number | null };

function matchesFilter(entry: WalletEntry, filter: ActivityFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'commission':
      return entry.kind === 'commission';
    case 'on_hold':
      return entry.kind === 'held_payment';
    case 'in':
      return entryDirection(entry) === 'in' && entry.kind !== 'held_payment';
    case 'out':
      return entryDirection(entry) === 'out' && entry.kind !== 'commission';
  }
}

export async function fetchActivity(query: ActivityQuery, cursor = 0): Promise<ActivityPage> {
  await delay(500);
  const from = fromISODate(query.from).getTime();
  const to = fromISODate(query.to).getTime() + 24 * 60 * 60 * 1000 - 1;

  const all = MOCK_ENTRIES.filter(e => {
    const t = new Date(e.occurredAt).getTime();
    return t >= from && t <= to && matchesFilter(e, query.filter);
  }).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));

  const page = all.slice(cursor, cursor + ACTIVITY_PAGE_SIZE);
  const next = cursor + ACTIVITY_PAGE_SIZE;
  return { entries: page, nextCursor: next < all.length ? next : null };
}

export async function fetchEntry(id: string): Promise<WalletEntry> {
  await delay(300);
  const entry = MOCK_ENTRIES.find(e => e.id === id);
  if (!entry) {
    throw new Error('Entry not found');
  }
  return entry;
}

// ---- Holds ------------------------------------------------------------------

export async function fetchHolds(): Promise<Hold[]> {
  await delay(400);
  return MOCK_HOLDS;
}

export async function fetchHold(id: string): Promise<Hold> {
  await delay(300);
  const hold = MOCK_HOLDS.find(h => h.id === id);
  if (!hold) {
    throw new Error('Hold not found');
  }
  return hold;
}

// ---- Statements -------------------------------------------------------------

export async function createStatement(from: string, to: string): Promise<Statement> {
  await delay(1500);
  // Server guarantees opening + in − out = closing (5.16 dev note).
  const openingKobo = 115_585_000;
  const moneyInKobo = 31_000_000;
  const moneyOutKobo = 15_135_000;
  return {
    fileName: `Statement ${from} to ${to}.pdf`,
    pages: 3,
    entryCount: 42,
    from,
    to,
    openingKobo,
    moneyInKobo,
    moneyOutKobo,
    closingKobo: openingKobo + moneyInKobo - moneyOutKobo,
    onHoldKobo: MOCK_ON_HOLD_KOBO,
    // No real endpoint yet. The app renders these bytes into a placeholder PDF
    // so the Save/Share flow is testable; point this at the real file later.
    url: '',
  };
}

// ---- Send -------------------------------------------------------------------

export async function fetchRecentRecipients(): Promise<Recipient[]> {
  await delay(300);
  return MOCK_RECIPIENTS;
}

/** Paga name enquiry. Resolves null when no OnCRE wallet uses the number (UC-W4 A1). */
export async function lookupRecipient(type: RecipientLookupType, value: string): Promise<Recipient | null> {
  await delay(600);
  if (type === 'phone') {
    return MOCK_PHONE_DIRECTORY[value] ?? null;
  }
  return MOCK_RECIPIENTS.find(r => r.accountNumber === value) ?? null;
}

let pinAttemptsLeft = PIN_MAX_ATTEMPTS;

/** Server-side PIN check (never stored on the phone). */
export async function verifyPin(pin: string): Promise<PinCheck> {
  await delay(500);
  if (pin === MOCK_PIN) {
    pinAttemptsLeft = PIN_MAX_ATTEMPTS;
    return { ok: true };
  }
  pinAttemptsLeft = Math.max(0, pinAttemptsLeft - 1);
  return { ok: false, attemptsLeft: pinAttemptsLeft, locked: pinAttemptsLeft === 0 };
}

export type SendRequest = {
  idempotencyKey: string;
  accountNumber: string;
  amountKobo: number;
  note?: string;
};

export async function sendMoney(_req: SendRequest): Promise<SendResult> {
  const outcome = walletDev().sendOutcome;
  await delay(outcome === 'slow' ? 13_000 : 1800);
  return outcome === 'failed' ? { status: 'failed' } : { status: 'sent', entryId: 'e-to-0311' };
}

// ---- Withdraw ------------------------------------------------------------------

export async function fetchPayoutAccount(): Promise<PayoutAccount | null> {
  await delay(300);
  const payout = walletDev().payout;
  if (payout === 'none') {
    return null;
  }
  if (payout === 'cooling') {
    const ready = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return { ...MOCK_PAYOUT, readyFrom: ready.toISOString() };
  }
  return MOCK_PAYOUT;
}

export async function verifySmsCode(code: string): Promise<boolean> {
  await delay(500);
  return code === MOCK_SMS_CODE;
}

export async function resendSmsCode(): Promise<void> {
  await delay(400);
}

export type WithdrawRequest = {
  idempotencyKey: string;
  amountKobo: number;
};

export async function withdraw(_req: WithdrawRequest): Promise<WithdrawResult> {
  await delay(1800);
  return { status: walletDev().withdrawOutcome, entryId: 'e-wd-0931' };
}
