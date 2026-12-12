import React, { useState } from 'react';

import { useTheme } from '@/theme';
import { AmountField, Button, DetailList, ScreenLayout, ScreenTitle, TextField } from '@/components';
import { formatNairaShort } from '@/lib/currency';
import type { RootStackScreenProps } from '@/navigation/types';
import { checkAmount } from '../../amountRules';
import { SEND_FEE_KOBO, SEND_QUICK_PICKS_KOBO } from '../../constants';
import { useWalletSummary } from '../../hooks';

const PICKS = SEND_QUICK_PICKS_KOBO.map(kobo => ({ kobo, label: formatNairaShort(kobo) }));

/** How much? (5.23) / more than available (5.24). */
export function SendAmountScreen({ navigation, route }: RootStackScreenProps<'SendAmount'>) {
  const { spacing } = useTheme();
  const { recipientName, accountNumber } = route.params;
  const { data } = useWalletSummary();
  const [amountKobo, setAmountKobo] = useState(0);
  const [note, setNote] = useState('');

  const check = checkAmount({
    amountKobo,
    availableKobo: data?.availableKobo ?? 0,
    onHoldKobo: data?.onHoldKobo,
  });
  const fee: number = SEND_FEE_KOBO;

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={
        <Button
          label="Continue"
          disabled={!check.valid || !data}
          onPress={() =>
            navigation.navigate('SendPin', {
              recipientName,
              accountNumber,
              amountKobo,
              note: note.trim() || undefined,
            })
          }
        />
      }
    >
      <ScreenTitle title="How much?" subtitle={`To ${recipientName} · ${accountNumber}`} />
      <AmountField
        style={{ marginTop: spacing.lg }}
        valueKobo={amountKobo}
        onChangeKobo={setAmountKobo}
        autoFocus
        helper={check.helper}
        error={check.error}
        quickPicks={PICKS}
      />
      {check.valid ? (
        <>
          <TextField
            label="Note (optional)"
            value={note}
            onChangeText={setNote}
            maxLength={60}
            containerStyle={{ marginTop: spacing.md }}
          />
          <DetailList
            style={{ marginTop: spacing.sm }}
            items={[
              // PLACEHOLDER (Question 2): send fee.
              { label: 'Fee', value: fee === 0 ? 'Free' : formatNairaShort(fee) },
              { label: 'They get', value: formatNairaShort(amountKobo) },
            ]}
          />
        </>
      ) : null}
    </ScreenLayout>
  );
}
