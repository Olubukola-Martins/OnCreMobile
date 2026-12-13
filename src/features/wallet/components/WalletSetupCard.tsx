import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge, Button, DetailList, Text, type BadgeTone } from '@/components';
import type { SetupStepStatus, WalletSetup } from '../types';

const STATUS: Record<SetupStepStatus, { label: string; tone: BadgeTone }> = {
  not_started: { label: 'Not started', tone: 'neutral' },
  incomplete: { label: 'Incomplete', tone: 'neutral' },
  pending: { label: 'Pending', tone: 'warning' },
  done: { label: 'Done', tone: 'success' },
};

export type WalletSetupCardProps = {
  setup: WalletSetup;
  onContinue: () => void;
};

/** "Wallet setup" status rows + Create wallet to unlock (5.39). */
export function WalletSetupCard({ setup, onContinue }: WalletSetupCardProps) {
  const badge = (s: SetupStepStatus) => <Badge label={STATUS[s].label} tone={STATUS[s].tone} />;

  return (
    <View style={styles.container}>
      <Text variant="h4" color="primary">
        Wallet setup
      </Text>
      <DetailList
        items={[
          { label: 'BVN verification', value: badge(setup.bvn) },
          { label: 'Wallet creation', value: badge(setup.walletCreation) },
        ]}
      />
      <Button label="Create wallet to unlock" onPress={onContinue} />
      <Text variant="caption" color="secondary" align="center">
        Your account and cases stay available.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
});
