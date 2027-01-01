import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, TextInput, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '@/theme';
import { Button, Icon, ScreenLayout, ScreenTitle, SelectField, Text, TextField } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { lookupPayoutAccount } from '../api';
import { ACCOUNT_NUMBER_LENGTH } from '@/features/wallet/constants';

export function NewPayoutAccountScreen({ navigation, route }: RootStackScreenProps<'NewPayoutAccount'>) {
  const { colors, spacing } = useTheme();
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [bankName, setBankName] = useState<string | undefined>(route.params?.bankName);
  const [bankCode, setBankCode] = useState<string | undefined>(route.params?.bankCode);
  const [account, setAccount] = useState('');

  useEffect(() => {
    if (route.params?.bankName) {
      setBankName(route.params.bankName);
      setBankCode(route.params.bankCode);
    }
  }, [route.params?.bankName, route.params?.bankCode]);

  const complete = account.length === ACCOUNT_NUMBER_LENGTH;
  const lookup = useQuery({
    queryKey: ['settings', 'payout-lookup', account],
    queryFn: () => lookupPayoutAccount(account),
    enabled: complete,
    staleTime: 60_000,
  });

  const result = complete ? lookup.data : undefined;
  const ready = result?.status === 'ready';
  const mismatch = result?.status === 'mismatch';
  const notFound = result?.status === 'not_found';

  const continueToConfirm = () => {
    if (!bankCode || !bankName || !result || result.status === 'not_found') {
      return;
    }
    navigation.navigate('PayoutConfirm', {
      bankCode,
      bankName,
      accountNumber: account,
      accountName: result.accountName,
    });
  };

  const onChangeAccount = (text: string) => {
    const next = text.replace(/\D/g, '').slice(0, ACCOUNT_NUMBER_LENGTH);
    setAccount(next);
    if (next.length === ACCOUNT_NUMBER_LENGTH) {
      inputRef.current?.blur();
      Keyboard.dismiss();
    }
  };

  return (
    <ScreenLayout
      contentStyle={styles.content}
      footerStyle={styles.footer}
      onLeadingPress={navigation.goBack}
      footer={
        mismatch ? (
          <>
            <Button label="Change details" onPress={() => setAccount('')} />
            <Button
              label="Use this account"
              variant="secondary"
              onPress={continueToConfirm}
              style={styles.lastButton}
            />
          </>
        ) : (
          <Button label="Continue" disabled={!ready} onPress={continueToConfirm} style={styles.lastButton} />
        )
      }
    >
      <ScreenTitle
        title="New payout account"
        subtitle="It should be in your business name."
        titleVariant="h1"
      />

      <View style={styles.fields}>
        <SelectField
          label="Bank"
          value={bankName}
          placeholder="Choose your bank"
          onPress={() => navigation.navigate('ChooseBank', { selectedCode: bankCode })}
        />
        <TextField
          ref={inputRef}
          label="Account number"
          value={account}
          onChangeText={onChangeAccount}
          keyboardType="number-pad"
          maxLength={ACCOUNT_NUMBER_LENGTH}
          error={
            notFound
              ? `We couldn't find this account at ${bankName ?? 'the bank'}. Check the number.`
              : undefined
          }
        />
      </View>

      {complete && lookup.isFetching ? (
        <ActivityIndicator style={{ marginTop: spacing.md }} color={colors.text.secondary} />
      ) : null}

      {ready ? (
        <View style={styles.result}>
          <Icon name="check-circle" size={20} color={colors.status.success.fg} />
          <View style={styles.resultText}>
            <Text variant="bodyStrong" color="primary">
              {result.accountName}
            </Text>
            <Text variant="body" color="secondary">
              Name from {bankName}. It matches your business.
            </Text>
          </View>
        </View>
      ) : null}

      {mismatch ? (
        <View style={styles.result}>
          <Icon name="alert-triangle" size={20} color={colors.status.warning.fg} />
          <View style={styles.resultText}>
            <Text variant="bodyStrong" color="primary">
              {result.accountName}
            </Text>
            <Text variant="body" color="secondary">
              This name doesn't match Mama Amaka Provisions. You can still use it, but we'll check it before your
              first withdrawal.
            </Text>
          </View>
        </View>
      ) : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
  },
  footer: {
    paddingHorizontal: 24,
  },
  fields: {
    marginTop: 18,
    gap: 15,
  },
  result: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 14,
  },
  resultText: {
    flex: 1,
    gap: 2,
  },
  lastButton: {
    marginBottom: 10,
  },
});
