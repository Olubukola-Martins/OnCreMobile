import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, DetailRow, ScreenLayout, ScreenTitle, Text } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { MOCK_OWNER_PHONE_SHORT, MOCK_PAYOUT, MOCK_PAYOUT_MATCH_NAME } from '../mocks';
import { PAYOUT_COOLING_HOURS } from '../constants';

export function PayoutConfirmScreen({ navigation, route }: RootStackScreenProps<'PayoutConfirm'>) {
  const { bankCode, bankName, accountNumber, accountName } = route.params;

  const rows = [
    { label: 'Bank', value: bankName },
    { label: 'Account number', value: accountNumber },
    { label: 'Account name', value: accountName ?? MOCK_PAYOUT_MATCH_NAME },
    { label: 'Replaces', value: `${MOCK_PAYOUT.bankName} •••• ${MOCK_PAYOUT.accountLast4}` },
    { label: 'Withdrawals start', value: `In ${PAYOUT_COOLING_HOURS} hours` },
  ];

  return (
    <ScreenLayout
      contentStyle={styles.content}
      footerStyle={styles.footer}
      onLeadingPress={navigation.goBack}
      footer={
        <Button
          label="Send code"
          style={styles.lastButton}
          onPress={() =>
            navigation.navigate('PayoutSms', { bankCode, bankName, accountNumber, accountName })
          }
        />
      }
    >
      <ScreenTitle title="Check the new account" titleVariant="h1" />

      <View style={styles.table}>
        {rows.map((row, index) => (
          <DetailRow
            key={row.label}
            label={row.label}
            value={row.value}
            style={styles.row}
            last={index === rows.length - 1}
          />
        ))}
      </View>

      <Text variant="body" color="secondary" style={styles.note}>
        {`Next, we'll text a code to ${MOCK_OWNER_PHONE_SHORT}. Every owner gets a message once it's saved.`}
      </Text>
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
  table: {
    marginTop: 15,
  },
  row: {
    minHeight: 45,
    paddingVertical: 0,
  },
  note: {
    marginTop: 23,
  },
  lastButton: {
    marginBottom: 10,
  },
});
