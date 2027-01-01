import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Button, IconCircle, ScreenLayout, Text } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { PAYOUT_COOLING_HOURS } from '../constants';

function formatReadyTime(date: Date): string {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `tomorrow, ${hour12}:${minutes} ${suffix}`;
}

export function PayoutSavedScreen({ navigation, route }: RootStackScreenProps<'PayoutSaved'>) {
  const { colors } = useTheme();
  const { bankName, accountNumber } = route.params;
  const readyAt = new Date(Date.now() + PAYOUT_COOLING_HOURS * 60 * 60 * 1000);

  return (
    <ScreenLayout
      leading="close"
      onLeadingPress={() => navigation.navigate('PayoutAccount')}
      scroll={false}
      contentStyle={styles.content}
      footerStyle={styles.footer}
      footer={
        <Button
          label="Done"
          onPress={() => navigation.navigate('PayoutAccount')}
          style={styles.done}
        />
      }
    >
      <View style={styles.body}>
        <IconCircle
          name="check-circle"
          size={80}
          iconSize={32}
          tone="neutral"
          iconColor={colors.status.success.fg}
        />
        <Text variant="h2" color="primary" align="center" style={styles.title}>
          Payout account saved
        </Text>
        <Text variant="body" color="secondary" align="center" style={styles.description}>
          {`Withdrawals can go to ${bankName} •••• ${accountNumber.slice(-4)} from ${formatReadyTime(readyAt)}. We've told every owner.`}
        </Text>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
  },
  body: {
    alignItems: 'center',
    marginTop: 135,
  },
  title: {
    marginTop: 23,
  },
  description: {
    marginTop: 9,
  },
  footer: {
    paddingHorizontal: 24,
  },
  done: {
    marginBottom: 74,
  },
});
