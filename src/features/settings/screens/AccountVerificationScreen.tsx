import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Button, Divider, ListRow, ScreenLayout, Skeleton, Text } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { showToast } from '@/store/toast';
import { useVerification } from '../hooks';
import type { VerificationStep } from '../types';

export function AccountVerificationScreen({
  navigation,
}: RootStackScreenProps<'AccountVerification'>) {
  const { spacing } = useTheme();
  const { data, isPending, isError, refetch } = useVerification();

  const walletLocked = data?.steps.some(s => s.unlocksWallet) ?? false;

  const openStep = (step: VerificationStep) => {
    switch (step.action) {
      case 'profile':
        navigation.navigate('BusinessProfile');
        return;
      case 'support':
        navigation.navigate('HelpSupport');
        return;
      case 'wallet_setup':
        showToast('Wallet setup opens here');
        return;
      default:
        return;
    }
  };

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      contentStyle={{ paddingHorizontal: spacing.xl }}
    >
      <Text variant="h1" color="primary">
        Account verification
      </Text>

      {isPending ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          <Skeleton height={280} radiusValue={12} />
        </View>
      ) : isError || !data ? (
        <Button
          label="Retry"
          variant="secondary"
          style={{ marginTop: spacing.md }}
          onPress={() => refetch()}
        />
      ) : (
        <>
          <View style={styles.list}>
            {data.steps.map(step => (
              <View key={step.id}>
                {step.id === 'bvn' ? (
                  <Text variant="caption" color="secondary" style={styles.sectionLabel}>
                    Wallet setup
                  </Text>
                ) : null}
                <ListRow
                  title={step.label}
                  trailingText={{
                    primary: step.statusLabel,
                    primaryVariant: 'body',
                    primaryColor: 'secondary',
                  }}
                  showChevron={!!step.action}
                  trailingGap={12}
                  onPress={step.action ? () => openStep(step) : undefined}
                />
                <Divider />
              </View>
            ))}
          </View>

          {walletLocked ? (
            <Button
              label="Create wallet to unlock"
              style={styles.unlock}
              onPress={() => showToast('Wallet setup opens here')}
            />
          ) : null}
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: 16,
  },
  sectionLabel: {
    marginTop: 24,
    marginBottom: 28,
  },
  unlock: {
    marginTop: 24,
  },
});
