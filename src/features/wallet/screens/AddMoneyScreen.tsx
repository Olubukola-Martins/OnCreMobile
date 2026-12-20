import React from 'react';
import { StyleSheet } from 'react-native';

import { useTheme } from '@/theme';
import { Button, InlineAlert, ScreenLayout, ScreenTitle, Skeleton } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { useActiveBusiness } from '@/store/session';
import { copyAccountNumber, shareAccountDetails } from '../accountActions';
import { AccountDetailsList } from '../components/AccountDetailsList';
import { useWalletSummary } from '../hooks';

/** Add money (5.17) and its wallet-not-ready variant (5.19). */
export function AddMoneyScreen({ navigation }: RootStackScreenProps<'WalletAddMoney'>) {
  const { spacing } = useTheme();
  const business = useActiveBusiness();
  const { data } = useWalletSummary();
  const account = data?.account ?? null;
  const ready = !!account;

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={
        <>
          <Button label="Share details" disabled={!ready} onPress={() => account && shareAccountDetails(account)} />
          {ready ? (
            <Button
              label="Copy account number"
              variant="ghost"
              onPress={() => copyAccountNumber(account)}
              style={styles.ghost}
            />
          ) : null}
        </>
      }
    >
      <ScreenTitle
        title="Add money"
        subtitle="Transfer to this account from any bank app. It goes straight into your wallet."
      />
      {!data ? (
        <Skeleton height={200} radiusValue={12} style={{ marginTop: spacing.lg }} />
      ) : (
        <>
          {!ready ? (
            <InlineAlert
              tone="info"
              style={{ marginTop: spacing.md }}
              message="Your account number is being set up by Paga. We'll let you know when you can add money."
            />
          ) : null}
          <AccountDetailsList
            account={account}
            businessName={business.name}
            // PLACEHOLDER (Question 2): funding fee.
            extra={ready ? [{ label: 'Fee', value: 'Free' }] : []}
          />
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  ghost: {
    paddingVertical: 12,
  },
});
