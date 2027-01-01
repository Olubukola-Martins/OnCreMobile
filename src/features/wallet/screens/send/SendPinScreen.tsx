import React from 'react';

import { formatNairaShort } from '@/lib/currency';
import type { RootStackScreenProps } from '@/navigation/types';
import { PinEntry } from '@/components';
import { verifyPin } from '../../api';
import { PIN_LENGTH } from '../../constants';

/** Send: PIN (5.25). */
export function SendPinScreen({ navigation, route }: RootStackScreenProps<'SendPin'>) {
  const { recipientName, amountKobo } = route.params;
  return (
    <PinEntry
      subtitle={`You're sending ${formatNairaShort(amountKobo)} to ${recipientName}.`}
      length={PIN_LENGTH}
      verify={verifyPin}
      onBack={navigation.goBack}
      onVerified={() => navigation.replace('SendResult', route.params)}
    />
  );
}
