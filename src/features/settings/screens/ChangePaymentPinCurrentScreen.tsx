import React from 'react';

import { PinEntry } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { verifyPaymentPin } from '../api';
import { PAYMENT_PIN_LENGTH } from '../constants';

export function ChangePaymentPinCurrentScreen({
  navigation,
}: RootStackScreenProps<'ChangePaymentPinCurrent'>) {
  return (
    <PinEntry
      title="Enter your current payment PIN"
      subtitle={`Sending money and withdrawing use a ${PAYMENT_PIN_LENGTH}-digit PIN. Enter it to change it.`}
      length={PAYMENT_PIN_LENGTH}
      verify={verifyPaymentPin}
      onVerified={() => navigation.navigate('ChangePaymentPinNew')}
      onBack={navigation.goBack}
    />
  );
}
