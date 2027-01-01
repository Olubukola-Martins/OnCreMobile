import React from 'react';

import { PinEntry } from '@/components';
import { StyleSheet } from 'react-native';
import type { RootStackScreenProps } from '@/navigation/types';
import { verifyPaymentPin } from '../api';
import { PAYMENT_PIN_LENGTH } from '../constants';
import { useSavePayoutAccount } from '../hooks';

export function PayoutPinScreen({ navigation, route }: RootStackScreenProps<'PayoutPin'>) {
  const { bankCode, bankName, accountNumber, accountName } = route.params;
  const save = useSavePayoutAccount();

  const onVerified = () =>
    save.mutate(
      { bankCode, bankName, accountNumber, accountName },
      {
        onSuccess: () =>
          navigation.navigate('PayoutSaved', { bankCode, bankName, accountNumber }),
      },
    );

  return (
    <PinEntry
      title="Enter your payment PIN"
      subtitle={`To save ${bankName} •••• ${accountNumber.slice(-4)} as your\npayout account.`}
      length={PAYMENT_PIN_LENGTH}
      titleVariant="h1"
      subtitleSpacing={8}
      dotsSpacing={34}
      contentStyle={styles.content}
      verify={verifyPaymentPin}
      onVerified={onVerified}
      onBack={navigation.goBack}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    paddingBottom: 9,
  },
});
