import React from 'react';

import { PinEntry } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { verifyLoginPin } from '../api';
import { LOGIN_PIN_LENGTH } from '../constants';

export function ChangeLoginPinCurrentScreen({
  navigation,
}: RootStackScreenProps<'ChangeLoginPinCurrent'>) {
  return (
    <PinEntry
      title="Enter your current login PIN"
      subtitle={`Sign in uses a ${LOGIN_PIN_LENGTH}-digit PIN. Enter it to change it.`}
      length={LOGIN_PIN_LENGTH}
      verify={async pin => ({ ok: (await verifyLoginPin(pin)).ok })}
      onVerified={() => navigation.navigate('ChangeLoginPinNew')}
      onBack={navigation.goBack}
    />
  );
}
