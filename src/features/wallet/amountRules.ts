import { formatNairaShort } from '@/lib/currency';

export type AmountCheck = {
  /** Shown under the field in red; Continue stays off. */
  error?: string;
  /** Shown under the field when valid (e.g. "Available: ₦1,284,500"). */
  helper: string;
  valid: boolean;
};

/**
 * Checked as the user types against Available — held money can't be moved
 * (5.24, 5.30) — and against the per-transaction limit (5.31).
 */
export function checkAmount({
  amountKobo,
  availableKobo,
  onHoldKobo = 0,
  feeKobo = 0,
  limitKobo,
}: {
  amountKobo: number;
  availableKobo: number;
  onHoldKobo?: number;
  feeKobo?: number;
  limitKobo?: number;
}): AmountCheck {
  const helper = `Available: ${formatNairaShort(availableKobo)}`;
  if (amountKobo <= 0) {
    return { helper, valid: false };
  }
  if (amountKobo > availableKobo) {
    const held = onHoldKobo > 0 ? ` ${formatNairaShort(onHoldKobo)} is on hold.` : '';
    return { helper, valid: false, error: `That's more than your available ${formatNairaShort(availableKobo)}.${held}` };
  }
  if (limitKobo !== undefined && amountKobo > limitKobo) {
    return {
      helper,
      valid: false,
      error: `You can withdraw up to ${formatNairaShort(limitKobo)} at a time. Try a smaller amount.`,
    };
  }
  if (amountKobo <= feeKobo) {
    return { helper, valid: false, error: `The amount must be more than the ${formatNairaShort(feeKobo)} fee.` };
  }
  return { helper, valid: true };
}
