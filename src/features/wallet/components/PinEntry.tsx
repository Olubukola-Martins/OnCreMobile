import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Keypad, PinDots, ScreenLayout, ScreenTitle, Text } from '@/components';
import { useDigitEntry } from '@/hooks/useDigitEntry';
import { verifyPin } from '../api';
import { PIN_LENGTH } from '../constants';

export type PinEntryProps = {
  /** "You're sending ₦20,000 to Chuks Foods Ltd." */
  subtitle: string;
  onBack: () => void;
  /** Called once the server accepts the PIN. */
  onVerified: () => void;
};

/**
 * "Enter your payment PIN" (5.25 / 5.34). PIN is checked on the server and
 * never stored. Wrong PIN clears the dots and says how many tries are left;
 * the last wrong try locks money actions (same rules as Trade Credit 7.29).
 */
export function PinEntry({ subtitle, onBack, onVerified }: PinEntryProps) {
  const { colors, spacing } = useTheme();
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const pin = useDigitEntry(PIN_LENGTH, async value => {
    setChecking(true);
    const result = await verifyPin(value);
    setChecking(false);
    if (result.ok) {
      onVerified();
      return;
    }
    pin.reset();
    if (result.locked) {
      setLocked(true);
      setError('Too many wrong tries. Money actions are locked. Reset your PIN in More > Security.');
    } else {
      setError(
        `That PIN isn't right. ${result.attemptsLeft} ${result.attemptsLeft === 1 ? 'try' : 'tries'} left.`,
      );
    }
  });

  return (
    <ScreenLayout onLeadingPress={onBack} scroll={false}>
      <ScreenTitle title="Enter your payment PIN" subtitle={subtitle} />
      <View style={[styles.dots, { marginTop: spacing.xl }]}>
        <PinDots length={PIN_LENGTH} filled={pin.value.length} error={!!error && pin.value.length === 0} />
        {checking ? <ActivityIndicator color={colors.text.secondary} /> : null}
      </View>
      {error ? (
        <Text variant="caption" align="center" style={{ color: colors.status.error.fg, marginTop: spacing.sm }}>
          {error}
        </Text>
      ) : null}
      <View style={styles.spacer} />
      <Keypad
        disabled={checking || locked}
        onPressKey={d => {
          setError(null);
          pin.press(d);
        }}
        onDelete={pin.remove}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  dots: {
    alignItems: 'center',
    gap: 12,
  },
  spacer: {
    flex: 1,
  },
});
