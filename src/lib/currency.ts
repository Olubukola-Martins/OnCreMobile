/** Naira formatting. Money is held in kobo (integer) to avoid float drift. */

export const NAIRA = '₦'; // ₦

export type MoneyParts = {
  symbol: string;
  /** Grouped integer part, e.g. "1,284,500". */
  main: string;
  /** Decimal part including the dot, e.g. ".00". */
  decimals: string;
};

/** Split a kobo amount into parts so the hero can style the decimals smaller. */
export function nairaParts(kobo: number): MoneyParts {
  const naira = kobo / 100;
  const [whole, frac = '00'] = Math.abs(naira).toFixed(2).split('.');
  const grouped = Number(whole).toLocaleString('en-NG');
  const sign = naira < 0 ? '-' : '';
  return { symbol: NAIRA, main: `${sign}${grouped}`, decimals: `.${frac}` };
}

/** Flat formatted string, e.g. "₦1,284,500.00". */
export function formatNaira(kobo: number): string {
  const { symbol, main, decimals } = nairaParts(kobo);
  return `${symbol}${main}${decimals}`;
}

/** Compact form without decimals, e.g. "₦45,000". */
export function formatNairaShort(kobo: number): string {
  const naira = Math.round(kobo / 100);
  return `${NAIRA}${naira.toLocaleString('en-NG')}`;
}

/** Typographic minus — lines up with "+" in amount columns. */
export const MINUS = '−';

/** Always-signed compact form, e.g. "+₦15,000" / "−₦1,500" (zero has no sign). */
export function formatNairaSigned(kobo: number): string {
  const sign = kobo > 0 ? '+' : kobo < 0 ? MINUS : '';
  return `${sign}${formatNairaShort(Math.abs(kobo))}`;
}

/** Placeholder for a hidden amount (balance hidden on this device). */
export const MASKED_AMOUNT = '••••';

/** Whole-naira digits typed by the user ("20000") → kobo. Empty → 0. */
export function nairaDigitsToKobo(digits: string): number {
  const naira = Number(digits.replace(/\D/g, '') || '0');
  return naira * 100;
}

/** Kobo → whole-naira digits for an input ("20000"). Zero → "". */
export function koboToNairaDigits(kobo: number): string {
  return kobo > 0 ? String(Math.floor(kobo / 100)) : '';
}
