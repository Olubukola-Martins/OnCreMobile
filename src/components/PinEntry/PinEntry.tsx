import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { TypographyVariant } from '@/theme';
import { PinPad } from './PinPad';
import { useDigitEntry } from '@/hooks/useDigitEntry';

export type PinEntryProps = {
  subtitle: string;
  title?: string;
  length?: number;
  titleVariant?: TypographyVariant;
  subtitleSpacing?: number;
  dotsSpacing?: number;
  contentStyle?: StyleProp<ViewStyle>;
  verify: (pin: string) => Promise<PinCheckResult>;
  maxAttempts?: number;
  lockedMessage?: string;
  onBack: () => void;
  onVerified: () => void;
};

export type PinCheckResult = {
  ok: boolean;
  attemptsLeft?: number;
  locked?: boolean;
};

const DEFAULT_LOCKED =
  'Too many wrong tries. Money actions are locked. Reset your PIN in More > Security.';

export function PinEntry({
  subtitle,
  title = 'Enter your payment PIN',
  length = 4,
  titleVariant,
  subtitleSpacing,
  dotsSpacing,
  contentStyle,
  verify,
  maxAttempts = 3,
  lockedMessage = DEFAULT_LOCKED,
  onBack,
  onVerified,
}: PinEntryProps) {
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [triesLeft, setTriesLeft] = useState(maxAttempts);

  const pin = useDigitEntry(length, async value => {
    setChecking(true);
    const result = await verify(value);
    setChecking(false);
    if (result.ok) {
      onVerified();
      return;
    }
    pin.reset();
    const left = result.attemptsLeft ?? Math.max(0, triesLeft - 1);
    setTriesLeft(left);
    if (result.locked === true || left === 0) {
      setLocked(true);
      setError(lockedMessage);
    } else {
      setError(`That PIN isn't right. ${left} ${left === 1 ? 'try' : 'tries'} left.`);
    }
  });

  return (
    <PinPad
      title={title}
      subtitle={subtitle}
      length={length}
      filled={pin.value.length}
      titleVariant={titleVariant}
      subtitleSpacing={subtitleSpacing}
      dotsSpacing={dotsSpacing}
      contentStyle={contentStyle}
      error={error}
      busy={checking}
      disabled={locked}
      onBack={onBack}
      onKey={d => {
        setError(null);
        pin.press(d);
      }}
      onDelete={pin.remove}
    />
  );
}
