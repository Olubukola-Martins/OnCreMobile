import React, { useState } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';
import {
  AmountField,
  Button,
  DetailList,
  Divider,
  EmptyState,
  IconCircle,
  InlineAlert,
  ListRow,
  ScreenLayout,
  Skeleton,
  Text,
  TextLink,
} from '@/components';
import { formatNairaShort } from '@/lib/currency';
import { formatDayMonthTime } from '@/lib/dates';
import type { RootStackScreenProps } from '@/navigation/types';
import { useActiveBusiness } from '@/store/session';
import { showToast } from '@/store/toast';
import { checkAmount } from '../../amountRules';
import { WITHDRAW_FEE_KOBO, WITHDRAW_LIMIT_KOBO, WITHDRAW_QUICK_PICKS_KOBO } from '../../constants';
import { usePayoutAccount, useWalletSummary } from '../../hooks';
import type { PayoutAccount } from '../../types';

/** Withdraw amount (5.29), errors (5.30/5.31), cooling (5.32), no payout account (5.33). */
export function WithdrawAmountScreen({ navigation }: RootStackScreenProps<'WithdrawAmount'>) {
  const { colors, spacing } = useTheme();
  const business = useActiveBusiness();
  const summary = useWalletSummary();
  const payout = usePayoutAccount();
  const [amountKobo, setAmountKobo] = useState(0);

  // TODO: Add/Change bank account flow (bank picker + name check + PIN). Starts the cooling period.
  const changeAccount = () => showToast('Bank account setup opens here');

  if (payout.isPending || !summary.data) {
    return (
      <ScreenLayout onLeadingPress={navigation.goBack}>
        <Skeleton height={56} radiusValue={12} style={{ marginTop: spacing.lg }} />
        <Skeleton height={56} radiusValue={12} style={{ marginTop: spacing.md }} />
      </ScreenLayout>
    );
  }

  const account: PayoutAccount | null | undefined = payout.data;
  if (!account) {
    return (
      <ScreenLayout
        onLeadingPress={navigation.goBack}
        scroll={false}
        footer={<Button label="Add bank account" onPress={changeAccount} />}
      >
        <EmptyState
          icon="landmark"
          title="Add a bank account first"
          description={`Withdrawals go to one bank account in your business name, ${business.name}.`}
        />
      </ScreenLayout>
    );
  }

  const { availableKobo, onHoldKobo } = summary.data;
  const cooling = !!account.readyFrom && new Date(account.readyFrom) > new Date();
  const fee: number = WITHDRAW_FEE_KOBO;
  const check = checkAmount({ amountKobo, availableKobo, onHoldKobo, feeKobo: fee, limitKobo: WITHDRAW_LIMIT_KOBO });
  // The field is the amount that leaves the wallet; the fee comes out of it
  // (5.29: ₦100,000 → bank gets ₦99,950). So "All of it" = all of Available,
  // and the bank gets Available − fee. Capped at the per-withdrawal limit;
  // when the cap applies the chip says so instead of promising everything.
  const capped = availableKobo > WITHDRAW_LIMIT_KOBO;
  const allOfIt = Math.max(0, Math.min(availableKobo, WITHDRAW_LIMIT_KOBO));
  const picks = [
    ...WITHDRAW_QUICK_PICKS_KOBO.filter(kobo => kobo < allOfIt).map(kobo => ({ kobo, label: formatNairaShort(kobo) })),
    { kobo: allOfIt, label: capped ? `Max ${formatNairaShort(allOfIt)}` : 'All of it' },
  ];

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={
        <Button
          label="Continue"
          disabled={!check.valid || cooling}
          onPress={() => navigation.navigate('WithdrawPin', { amountKobo })}
        />
      }
    >
      <Text variant="h2" color="primary" accessibilityRole="header">
        Withdraw
      </Text>
      <Divider style={{ marginTop: spacing.md }} />
      <ListRow
        leading={<IconCircle name="landmark" size={36} iconSize={18} />}
        title={`${account.bankName} ••${account.accountLast4}`}
        description={cooling ? `Ready to use from ${formatDayMonthTime(account.readyFrom!)}` : account.accountName}
        descriptionColor={cooling ? colors.status.warning.fg : undefined}
        trailing={cooling ? undefined : <TextLink label="Change" onPress={changeAccount} />}
      />
      <Divider />

      <View style={{ gap: spacing.md, marginTop: spacing.md }}>
        {cooling ? (
          <InlineAlert
            tone="info"
            message={`You added this account recently. To keep your money safe, you can withdraw to it from ${formatDayMonthTime(account.readyFrom!)}.`}
          />
        ) : null}
        <AmountField
          valueKobo={amountKobo}
          onChangeKobo={setAmountKobo}
          disabled={cooling}
          autoFocus={!cooling}
          helper={check.helper}
          error={check.error}
          quickPicks={cooling ? undefined : picks}
        />
      </View>

      {check.valid && !cooling ? (
        <DetailList
          style={{ marginTop: spacing.sm }}
          items={[
            // PLACEHOLDER (Decision 8): withdrawal fee and who pays it.
            { label: 'Fee', value: fee === 0 ? 'Free' : formatNairaShort(fee) },
            { label: 'Your bank gets', value: formatNairaShort(amountKobo - fee) },
          ]}
        />
      ) : null}
    </ScreenLayout>
  );
}
