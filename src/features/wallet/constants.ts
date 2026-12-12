/**
 * Wallet rules. Values marked PLACEHOLDER are open decisions in the design
 * (see the "Decision"/"Question" notes) — the server stays the source of truth
 * and should eventually send these down instead of the app hard-coding them.
 */

/** Entries shown on the Wallet tab (UC-W1-3). */
export const RECENT_ACTIVITY_COUNT = 5;
/** Activity page size for infinite scroll (5.8). */
export const ACTIVITY_PAGE_SIZE = 30;

/** Paga account numbers / Wallet IDs are 10 digits. */
export const ACCOUNT_NUMBER_LENGTH = 10;
/** Local phone digits after +234. */
export const PHONE_LENGTH = 10;

/** PLACEHOLDER — PIN length is an open note on 5.25. */
export const PIN_LENGTH = 4;
export const PIN_MAX_ATTEMPTS = 3;
export const SMS_CODE_LENGTH = 6;
export const SMS_RESEND_SECONDS = 60;

/** PLACEHOLDER (Question 2) — fee on wallet-to-wallet sends. */
export const SEND_FEE_KOBO = 0;
/** PLACEHOLDER (Decision 8) — withdrawal fee. */
export const WITHDRAW_FEE_KOBO = 5_000;
/** PLACEHOLDER (Question 1 / Decision 3) — Paga per-withdrawal limit. */
export const WITHDRAW_LIMIT_KOBO = 100_000_000;
/** PLACEHOLDER (not in PRD) — withdrawals at/above this ask for an SMS code. */
export const WITHDRAW_SMS_THRESHOLD_KOBO = 10_000_000;

/** After this long a send shows "Still working" (UC-W4-4). */
export const SEND_SLOW_MS = 10_000;

export const SEND_QUICK_PICKS_KOBO = [500_000, 1_000_000, 2_000_000];
export const WITHDRAW_QUICK_PICKS_KOBO = [5_000_000, 10_000_000];

/** How many recent recipients to show on 5.20. */
export const RECENT_RECIPIENT_COUNT = 5;
