import React from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';
import { Button, DetailList, ScreenLayout, ScreenTitle, Skeleton } from '@/components';
import { formatDate } from '@/lib/dates';
import type { RootStackScreenProps } from '@/navigation/types';
import { usePayoutAccount } from '../hooks';

export function PayoutAccountScreen({ navigation }: RootStackScreenProps<'PayoutAccount'>) {
  const { spacing } = useTheme();
  const { data, isPending, isError, refetch } = usePayoutAccount();

  const cooling = data?.readyFrom ? new Date(data.readyFrom) : null;
  const coolingActive = !!cooling && cooling.getTime() > Date.now();

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={
        data ? <Button label="Change account" onPress={() => navigation.navigate('NewPayoutAccount')} /> : undefined
      }
    >
      <ScreenTitle
        title="Payout account"
        subtitle="Withdrawals go to this account. Only an owner can change it."
      />

      {isPending ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
          <Skeleton height={180} radiusValue={12} />
        </View>
      ) : isError || !data ? (
        <Button label="Retry" variant="secondary" style={{ marginTop: spacing.lg }} onPress={() => refetch()} />
      ) : (
        <DetailList
          style={{ marginTop: spacing.lg }}
          items={[
            { label: 'Bank', value: data.bankName },
            { label: 'Account number', value: `•••• ${data.accountLast4}` },
            { label: 'Account name', value: data.accountName },
            { label: 'Added', value: formatDate(data.addedAt) },
            coolingActive && cooling
              ? { label: 'Ready from', value: formatDate(cooling), tone: 'warning' as const }
              : false,
          ]}
        />
      )}
    </ScreenLayout>
  );
}
