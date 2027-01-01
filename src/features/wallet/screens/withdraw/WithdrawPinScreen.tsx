import React from 'react';

import { formatNairaShort } from '@/lib/currency';
import type { RootStackScreenProps } from '@/navigation/types';
import { PinEntry } from '@/components';
import { verifyPin } from '../../api';
import { PIN_LENGTH, WITHDRAW_SMS_THRESHOLD_KOBO } from '../../constants';
import { usePayoutAccount } from '../../hooks';

/** Withdraw: PIN (5.34). At/above the SMS amount → code (5.35), else straight to result. */
export function WithdrawPinScreen({ navigation, route }: RootStackScreenProps<'WithdrawPin'>) {
  const { amountKobo } = route.params;
  const { data: account } = usePayoutAccount();
  const to = account ? `${account.bankName} ••${account.accountLast4}` : 'your bank';

  return (
    <PinEntry
      subtitle={`You're withdrawing ${formatNairaShort(amountKobo)} to ${to}.`}
      length={PIN_LENGTH}
      verify={verifyPin}
      onBack={navigation.goBack}
      onVerified={() =>
        amountKobo >= WITHDRAW_SMS_THRESHOLD_KOBO
          ? navigation.replace('WithdrawSms', { amountKobo })
          : navigation.replace('WithdrawResult', { amountKobo })
      }
    />
  );
}
