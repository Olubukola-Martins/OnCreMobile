import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Icon, OtpInput, ScreenLayout, ScreenTitle, Text, TextLink } from '@/components';
import { useCountdown } from '@/hooks/useCountdown';
import type { RootStackScreenProps } from '@/navigation/types';
import { showToast } from '@/store/toast';
import { resendSmsCode, verifySmsCode } from '../../api';
import { SMS_CODE_LENGTH, SMS_RESEND_SECONDS } from '../../constants';
import { MOCK_OWNER_PHONE_MASKED } from '../../mocks';

/** Withdraw: SMS code (5.35) — same input, timer and paste as sign-up 1.5. */
export function WithdrawSmsScreen({ navigation, route }: RootStackScreenProps<'WithdrawSms'>) {
  const { colors, spacing } = useTheme();
  const { amountKobo } = route.params;
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useCountdown(SMS_RESEND_SECONDS);

  const submit = async (value: string) => {
    setChecking(true);
    const ok = await verifySmsCode(value);
    setChecking(false);
    if (ok) {
      navigation.replace('WithdrawResult', { amountKobo });
    } else {
      setError("That code isn't right. Check the SMS and try again.");
      setCode('');
    }
  };

  const resend = async () => {
    await resendSmsCode();
    timer.restart();
    showToast('New code sent');
  };

  // TODO: "Change number" — goes to the owner's phone settings (not designed).
  const changeNumber = () => navigation.navigate('Tabs', { screen: 'More' });

  return (
    <ScreenLayout onLeadingPress={navigation.goBack}>
      <ScreenTitle
        title="Enter the code we sent"
        subtitle={`This is a large withdrawal, so we sent a ${SMS_CODE_LENGTH}-digit code to ${MOCK_OWNER_PHONE_MASKED}.`}
      />
      <OtpInput
        style={{ marginTop: spacing.lg }}
        value={code}
        length={SMS_CODE_LENGTH}
        error={!!error}
        autoFocus
        onChange={v => {
          setError(null);
          setCode(v);
        }}
        onComplete={submit}
      />
      {error ? (
        <Text variant="caption" style={{ color: colors.status.error.fg, marginTop: spacing.xs }}>
          {error}
        </Text>
      ) : null}
      <View style={[styles.row, { marginTop: spacing.md }]}>
        {timer.done ? (
          <TextLink label="Resend code" variant="body" onPress={resend} />
        ) : (
          <View style={styles.timer}>
            <Icon name="clock" size={14} color={colors.text.secondary} />
            <Text variant="caption" color="secondary">
              Resend code in {timer.label}
            </Text>
          </View>
        )}
        <TextLink label="Change number" variant="body" onPress={changeNumber} />
      </View>
      {checking ? <ActivityIndicator style={{ marginTop: spacing.lg }} color={colors.text.secondary} /> : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
