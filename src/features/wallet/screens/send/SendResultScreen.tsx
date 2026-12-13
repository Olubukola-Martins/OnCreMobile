import React from 'react';
import { StyleSheet } from 'react-native';

import { Button, ResultView, ScreenLayout } from '@/components';
import { formatNairaShort } from '@/lib/currency';
import type { RootStackScreenProps } from '@/navigation/types';
import { showToast } from '@/store/toast';
import { sendMoney } from '../../api';
import { useMoneyMovement } from '../../useMoneyMovement';

/** Sending (5.26) → Sent (5.27) / Couldn't send (5.28). */
export function SendResultScreen({ navigation, route }: RootStackScreenProps<'SendResult'>) {
  const { recipientName, accountNumber, amountKobo, note } = route.params;
  const send = useMoneyMovement('send', idempotencyKey =>
    sendMoney({ idempotencyKey, accountNumber, amountKobo, note }),
  );

  const amount = formatNairaShort(amountKobo);
  const done = () => navigation.popTo('Tabs', { screen: 'Wallet' });
  // TODO: render a receipt image (amount, both names, date, reference) and share it.
  const shareReceipt = () => showToast('Receipt sharing coming soon');

  const failed = send.isError || send.data?.status === 'failed';
  const sent = send.data?.status === 'sent';

  return (
    <ScreenLayout
      leading="none"
      scroll={false}
      footer={
        sent ? (
          <>
            <Button label="Done" onPress={done} />
            <Button label="Share receipt" variant="ghost" onPress={shareReceipt} style={styles.ghost} />
          </>
        ) : failed ? (
          <>
            <Button label="Send to someone else" onPress={() => navigation.popTo('SendRecipient')} />
            <Button label="Done" variant="ghost" onPress={done} style={styles.ghost} />
          </>
        ) : undefined
      }
    >
      {sent ? (
        <ResultView
          kind="success"
          amount={amount}
          recipientLabel={recipientName}
          title="Sent"
          description="It's in their wallet now. You'll find it in your activity."
        />
      ) : failed ? (
        <ResultView
          kind="error"
          amount={amount}
          recipientLabel={recipientName}
          title="Couldn't send"
          description={
            send.isError
              ? "We couldn't reach the server. Nothing left your wallet."
              : "This business can't receive money right now. Nothing left your wallet."
          }
        />
      ) : (
        <ResultView
          kind="loading"
          amount={amount}
          recipientLabel={recipientName}
          title={send.slow ? 'Still working…' : 'Sending…'}
          description={send.slow ? "This is taking longer than usual. Don't close the app." : undefined}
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
