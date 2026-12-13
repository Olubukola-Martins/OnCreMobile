import React from 'react';
import { StyleSheet } from 'react-native';

import { useTheme } from '@/theme';
import { AmountHeader, Button, DetailList, EmptyState, InlineAlert, ScreenLayout, Skeleton } from '@/components';
import { MASKED_AMOUNT, formatNairaShort } from '@/lib/currency';
import { formatDateTime } from '@/lib/dates';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSessionStore } from '@/store/session';
import { HOLD_REASON_LABEL } from '../entryPresentation';
import { useHold } from '../hooks';

/** Hold detail (5.14). */
export function HoldDetailScreen({ navigation, route }: RootStackScreenProps<'WalletHold'>) {
  const { spacing } = useTheme();
  const hidden = !useSessionStore(s => s.balanceVisible);
  const { data: hold, isPending, isError, refetch } = useHold(route.params.holdId);

  // TODO: deep-link to the case and to support once those flows exist.
  const viewCase = () => navigation.navigate('Tabs', { screen: 'Recovery' });
  const contactSupport = () => navigation.navigate('Tabs', { screen: 'More' });

  if (isPending) {
    return (
      <ScreenLayout onLeadingPress={navigation.goBack}>
        <Skeleton height={240} radiusValue={12} style={{ marginTop: spacing.xl }} />
      </ScreenLayout>
    );
  }

  if (isError || !hold) {
    return (
      <ScreenLayout onLeadingPress={navigation.goBack} scroll={false}>
        <EmptyState icon="alert-circle" title="We couldn't load this hold" actionLabel="Retry" onAction={() => { refetch(); }} />
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={
        <>
          {hold.caseId ? <Button label={`View case ${hold.caseId}`} onPress={viewCase} /> : null}
          <Button label="Contact support" variant="ghost" onPress={contactSupport} style={styles.ghost} />
        </>
      }
    >
      <AmountHeader
        icon="clock"
        caption={`Payment from ${hold.payerName}`}
        amount={hidden ? `₦${MASKED_AMOUNT}` : formatNairaShort(hold.amountKobo)}
        status="On hold"
        statusTone="warning"
      />
      <DetailList
        items={[
          { label: 'Reason', value: HOLD_REASON_LABEL[hold.reason] },
          hold.caseId ? { label: 'Case', value: hold.caseId, tone: 'link', onPress: viewCase } : null,
          { label: 'Held since', value: formatDateTime(hold.heldSince) },
          { label: 'Expected release', value: hold.expectedRelease },
          { label: 'Reference', value: hold.reference },
        ]}
      />
      {hold.note ? <InlineAlert tone="warning" message={hold.note} style={{ marginTop: spacing.md }} /> : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  ghost: {
    paddingVertical: 12,
  },
});
