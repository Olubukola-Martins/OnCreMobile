import React, { useState } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { fontFamily, inputTypography, useTheme } from '@/theme';
import { FieldShell } from '@/components/Field';
import { SegmentedControl } from '@/components/SegmentedControl';
import { NAIRA, koboToNairaDigits, nairaDigitsToKobo } from '@/lib/currency';

export type AmountQuickPick = {
  label: string;
  kobo: number;
};

export type AmountFieldProps = {
  /** Amount in kobo; 0 renders an empty field. Whole naira only. */
  valueKobo: number;
  onChangeKobo: (kobo: number) => void;
  label?: string;
  helper?: string;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Chips under the field; the one matching the value is selected. */
  quickPicks?: AmountQuickPick[];
  /** Upper bound on what can be typed (stops runaway input), in kobo. */
  maxKobo?: number;
  style?: StyleProp<ViewStyle>;
};

const DEFAULT_MAX_KOBO = 100_000_000_000; // ₦1bn — guard only, not a business limit.

/** Group whole-naira digits with commas as the user types: "1500000" → "1,500,000". */
const group = (digits: string) => (digits ? Number(digits).toLocaleString('en-NG') : '');

/**
 * Naira amount input: "Amount" label, ₦ prefix, live thousands separators,
 * helper/error beneath and optional quick-pick chips (as on Credit 7.1).
 */
export function AmountField({
  valueKobo,
  onChangeKobo,
  label = 'Amount',
  helper,
  error,
  disabled = false,
  autoFocus = false,
  quickPicks,
  maxKobo = DEFAULT_MAX_KOBO,
  style,
}: AmountFieldProps) {
  const { colors, spacing } = useTheme();
  const [focused, setFocused] = useState(false);
  const digits = koboToNairaDigits(valueKobo);

  const handleChange = (text: string) => {
    const kobo = nairaDigitsToKobo(text);
    if (kobo <= maxKobo) {
      onChangeKobo(kobo);
    }
  };

  const selectedPick = quickPicks?.find(p => p.kobo === valueKobo && valueKobo > 0);

  return (
    <View style={style}>
      <FieldShell label={label} helper={helper} error={error} focused={focused} disabled={disabled}>
        {/*
          ₦ is part of the input's own text (not a sibling <Text>) so symbol and
          digits share one baseline. handleChange strips non-digits, so the
          prefix never leaks into the value.
        */}
        <TextInput
          value={digits ? `${NAIRA}${group(digits)}` : ''}
          onChangeText={handleChange}
          editable={!disabled}
          autoFocus={autoFocus}
          keyboardType="number-pad"
          placeholder={`${NAIRA}0`}
          placeholderTextColor={colors.text.tertiary}
          accessibilityLabel={label}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            inputTypography('bodyLarge'),
            { color: disabled ? colors.text.disabled : colors.text.primary, fontFamily },
          ]}
        />
      </FieldShell>

      {quickPicks && quickPicks.length > 0 ? (
        <SegmentedControl
          style={[styles.picks, { marginTop: spacing.sm }]}
          options={quickPicks.map(p => ({ label: p.label, value: p.label }))}
          value={selectedPick?.label ?? ''}
          onChange={pickedLabel => {
            if (disabled) {
              return;
            }
            const pick = quickPicks.find(p => p.label === pickedLabel);
            if (pick) {
              onChangeKobo(pick.kobo);
            }
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    padding: 0,
    margin: 0,
  },
  picks: {
    flexWrap: 'wrap',
  },
});
