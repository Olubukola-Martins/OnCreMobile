import React from 'react';

import type { RootStackScreenProps } from '@/navigation/types';
import { showToast } from '@/store/toast';
import { changeLoginPin } from '../api';
import { LOGIN_PIN_LENGTH } from '../constants';
import { PinChooseScreen } from '../components/PinChooseScreen';

export function ChangeLoginPinNewScreen({ navigation }: RootStackScreenProps<'ChangeLoginPinNew'>) {
  return (
    <PinChooseScreen
      title="Choose a new login PIN"
      subtitle={`${LOGIN_PIN_LENGTH} digits to sign in. Avoid sequences like 123456.`}
      length={LOGIN_PIN_LENGTH}
      save={changeLoginPin}
      onSaved={() => {
        showToast('Login PIN changed');
        navigation.navigate('Security');
      }}
      onBack={navigation.goBack}
    />
  );
}
