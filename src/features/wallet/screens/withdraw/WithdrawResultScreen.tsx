import React from 'react';
import { StyleSheet } from 'react-native';

import { Button, ResultView, ScreenLayout } from '@/components';
import { formatNairaShort } from '@/lib/currency';
import type { RootStackScreenProps } from '@/navigation/types';
import { showToast } from '@/store/toast';
import { withdraw } from '../../api';
import { WITHDRAW_FEE_KOBO } from '../../constants';
import { usePayoutAccount } from '../../hooks';
import { useMoneyMovement } from '../../useMoneyMovement';

/** Withdrawal processing (5.36) → paid (5.37) / failed (5.38). */
export function WithdrawResultScreen({ navigation, route }: RootStackScreenProps<'WithdrawResult'>) {
  const { amountKobo } = route.params;
  const { data: account } = usePayoutAccount();
  const run = useMoneyMovement('withdraw', idempotencyKey => withdraw({ idempotencyKey, amountKobo }));

  const amount = formatNairaShort(amountKobo);
  const bankLabel = account ? `${account.bankName} ••${account.accountLast4}` : 'Your bank';
  const bankName = account?.bankName ?? 'Your bank';
  const done = () => navigation.popTo('Tabs', { screen: 'Wallet' });
  // TODO: payout account change flow.
  const changeAccount = () => showToast('Bank account setup opens here');

  const status = run.isError ? 'failed' : run.data?.status;
  const common = { amount, recipientLabel: bankLabel, recipientName: bankName };

  const footer =
    status === 'paid' ? (
      <>
        <Button label="Done" onPress={done} />
        <Button
          label="View details"
          variant="ghost"
          style={styles.ghost}
          onPress={() => run.data && navigation.replace('WalletEntry', { entryId: run.data.entryId })}
        />
      </>
    ) : status === 'failed' ? (
      <>
        {/* New attempt = new unique key (UC-W3 A3). Goes back to amount so it's a deliberate retry. */}
        <Button label="Try again" onPress={() => navigation.popTo('WithdrawAmount')} />
        <Button label="Change bank account" variant="ghost" style={styles.ghost} onPress={changeAccount} />
      </>
    ) : status === 'processing' ? (
      <Button label="Done" onPress={done} />
    ) : undefined;

  return (
    <ScreenLayout leading="none" scroll={false} footer={footer}>
      {status === 'paid' ? (
        <ResultView
          kind="success"
          {...common}
          title="Paid"
          description={`Your bank got ${formatNairaShort(amountKobo - WITHDRAW_FEE_KOBO)} after the ${formatNairaShort(WITHDRAW_FEE_KOBO)} fee.`}
        />
      ) : status === 'failed' ? (
        <ResultView
          kind="error"
          {...common}
          title="Withdrawal failed"
          description={`${bankName} didn't accept it. The money is back in your wallet and you weren't charged.`}
        />
      ) : status === 'processing' ? (
        <ResultView kind="pending" {...common} title="On its way" description="We'll let you know when your bank gets it." />
      ) : (
        <ResultView
          kind="loading"
          {...common}
          title={run.slow ? 'Still working…' : 'Withdrawing…'}
          description={run.slow ? "This is taking longer than usual. Don't close the app." : undefined}
        />
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  ghost: {
    paddingVertical: 12,
  },
});
