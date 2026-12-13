import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { EmptyState, IconCircle, InlineAlert, ListRow, ScreenLayout, Skeleton, Text } from '@/components';
import { MASKED_AMOUNT, formatNairaShort } from '@/lib/currency';
import { formatDayMonth, isSameDay } from '@/lib/dates';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSessionStore } from '@/store/session';
import { HOLD_REASON_LABEL } from '../entryPresentation';
import { useHolds } from '../hooks';

const sinceLabel = (iso: string) => (isSameDay(iso, new Date()) ? 'Since today' : `Since ${formatDayMonth(iso)}`);

/** On hold (5.13): total held + one row per hold with its plain reason. */
export function OnHoldScreen({ navigation }: RootStackScreenProps<'WalletOnHold'>) {
  const { spacing } = useTheme();
  const hidden = !useSessionStore(s => s.balanceVisible);
  const { data: holds, isPending, isError, refetch } = useHolds();

  // Server sends each hold's amount; the total is display-only.
  const totalKobo = holds?.reduce((sum, h) => sum + h.amountKobo, 0) ?? 0;

  return (
    <ScreenLayout onLeadingPress={navigation.goBack}>
      <Text variant="h2" color="primary" accessibilityRole="header">
        On hold
      </Text>

      {isPending ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
          <Skeleton width={160} height={40} radiusValue={8} />
          <Skeleton height={56} radiusValue={12} />
          <Skeleton height={56} radiusValue={12} />
        </View>
      ) : isError || !holds ? (
        <EmptyState
          fill={false}
          style={styles.state}
          icon="alert-circle"
          title="We couldn't load held money"
          actionLabel="Retry"
          onAction={() => { refetch(); }}
        />
      ) : holds.length === 0 ? (
        <EmptyState fill={false} style={styles.state} title="Nothing on hold" description="All your money is available." />
      ) : (
        <>
          <Text variant="display" color="primary" style={{ marginTop: spacing.lg }}>
            {hidden ? `₦${MASKED_AMOUNT}` : formatNairaShort(totalKobo)}
          </Text>
          <Text variant="body" color="secondary">
            Not part of your available balance until it's released.
          </Text>

          <View style={{ marginTop: spacing.md }}>
            {holds.map(hold => (
              <ListRow
                key={hold.id}
                title={HOLD_REASON_LABEL[hold.reason]}
                description={hold.description}
                leading={<IconCircle name="clock" size={32} iconSize={16} />}
                trailingText={{
                  primary: hidden ? MASKED_AMOUNT : formatNairaShort(hold.amountKobo),
                  secondary: sinceLabel(hold.heldSince),
                }}
                showChevron
                onPress={() => navigation.navigate('WalletHold', { holdId: hold.id })}
              />
            ))}
          </View>

          <InlineAlert
            tone="info"
            style={{ marginTop: spacing.md }}
            message="Held money moves to Available once the issue is settled. You don't need to do anything unless we contact you."
          />
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  state: {
    marginTop: 64,
  },
});
