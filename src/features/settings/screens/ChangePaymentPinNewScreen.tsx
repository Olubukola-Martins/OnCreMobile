import React from 'react';

import type { RootStackScreenProps } from '@/navigation/types';
import { showToast } from '@/store/toast';
import { changePaymentPin } from '../api';
import { PAYMENT_PIN_LENGTH } from '../constants';
import { PinChooseScreen } from '../components/PinChooseScreen';

export function ChangePaymentPinNewScreen({ navigation }: RootStackScreenProps<'ChangePaymentPinNew'>) {
  return (
    <PinChooseScreen
      title="Choose a new payment PIN"
      subtitle={`${PAYMENT_PIN_LENGTH} digits to send money. Avoid repeats like 1111 or sequences like 1234.`}
      length={PAYMENT_PIN_LENGTH}
      save={changePaymentPin}
      onSaved={() => {
        showToast('Payment PIN changed');
        navigation.navigate('Security');
      }}
      onBack={navigation.goBack}
    />
  );
}
