import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Keypad, ScreenLayout, ScreenTitle, Text, TextLink } from '@/components';
import { useCountdown } from '@/hooks/useCountdown';
import { useDigitEntry } from '@/hooks/useDigitEntry';
import { showToast } from '@/store/toast';
import type { RootStackScreenProps } from '@/navigation/types';
import { resendPayoutSms, verifyPayoutSms } from '../api';
import { PAYOUT_SMS_CODE_LENGTH, PAYOUT_SMS_RESEND_SECONDS } from '../constants';
import { MOCK_OWNER_PHONE_SHORT } from '../mocks';

export function PayoutSmsScreen({ navigation, route }: RootStackScreenProps<'PayoutSms'>) {
  const { colors, radius } = useTheme();
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useCountdown(PAYOUT_SMS_RESEND_SECONDS);

  const submit = async (value: string) => {
    setChecking(true);
    setError(null);
    const ok = await verifyPayoutSms(value);
    setChecking(false);
    if (ok) {
      navigation.navigate('PayoutPin', route.params);
    } else {
      setError("That code isn't right. Check the SMS and try again.");
      code.reset();
    }
  };

  const code = useDigitEntry(PAYOUT_SMS_CODE_LENGTH, submit);

  const resend = async () => {
    await resendPayoutSms();
    code.reset();
    setError(null);
    timer.restart();
    showToast('New code sent');
  };

  const activeIndex = code.value.length;
  const cells = Array.from({ length: PAYOUT_SMS_CODE_LENGTH });

  return (
    <ScreenLayout onLeadingPress={navigation.goBack} scroll={false} contentStyle={styles.content}>
      <ScreenTitle
        title="Enter the code"
        subtitle={`We sent it to ${MOCK_OWNER_PHONE_SHORT}.`}
        titleVariant="h1"
        subtitleSpacing={8}
      />

      <View style={[styles.cells, { marginTop: 26 }]}>
        {cells.map((_, i) => {
          const char = code.value[i];
          const active = !error && i === activeIndex;
          const borderColor = error
            ? colors.status.error.fg
            : active
              ? colors.brand.primary
              : colors.border.default;
          return (
            <View
              key={i}
              style={[
                styles.cell,
                {
                  borderRadius: radius.sm,
                  borderColor,
                  borderWidth: error || active ? 1.75 : 1,
                  backgroundColor: colors.bg.surface,
                },
              ]}
            >
              {char ? (
                <Text variant="h3" color="primary">
                  {char}
                </Text>
              ) : active ? (
                <View style={[styles.caret, { backgroundColor: colors.brand.primary }]} />
              ) : null}
            </View>
          );
        })}
      </View>

      {error ? (
        <Text variant="caption" style={[styles.error, { color: colors.status.error.fg }]}>
          {error}
        </Text>
      ) : null}

      <View style={{ marginTop: error ? 16 : 24 }}>
        {timer.done ? (
          <TextLink label="Resend code" variant="body" onPress={resend} />
        ) : (
          <Text variant="body" color="secondary">
            Resend code in {timer.label}
          </Text>
        )}
      </View>

      <View style={styles.spacer} />

      <Keypad
        disabled={checking}
        onPressKey={digit => {
          if (error) setError(null);
          code.press(digit);
        }}
        onDelete={() => {
          if (error) setError(null);
          code.remove();
        }}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    paddingBottom: 9,
  },
  cells: {
    flexDirection: 'row',
    gap: 6.5,
  },
  cell: {
    flex: 1,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caret: {
    width: 2,
    height: 24,
    borderRadius: 1,
  },
  error: {
    marginTop: 8,
  },
  spacer: {
    flex: 1,
  },
});
