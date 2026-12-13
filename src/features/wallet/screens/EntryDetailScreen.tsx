import React from 'react';
import { StyleSheet } from 'react-native';

import { AmountHeader, Button, DetailList, EmptyState, ScreenLayout, Skeleton } from '@/components';
import { MASKED_AMOUNT, formatNairaSigned } from '@/lib/currency';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSessionStore } from '@/store/session';
import { entryDetailRows } from '../entryDetails';
import { entryHeadline, entryIcon, entryStatus } from '../entryPresentation';
import { useEntry } from '../hooks';

/** Entry detail (5.10–5.12, 5.10b–d, 5.18). One screen; rows depend on the entry kind. */
export function EntryDetailScreen({ navigation, route }: RootStackScreenProps<'WalletEntry'>) {
  const hidden = !useSessionStore(s => s.balanceVisible);
  const { data: entry, isPending, isError, refetch } = useEntry(route.params.entryId);

  // TODO: deep-link to the case / Trade Credit detail once those stacks exist.
  const links = {
    openCase: () => navigation.navigate('Tabs', { screen: 'Recovery' }),
    openTradeCredit: () => navigation.navigate('Tabs', { screen: 'Credit' }),
  };
  // TODO: "Report a problem" → support flow (More > Help).
  const reportProblem = () => navigation.navigate('Tabs', { screen: 'More' });

  if (isPending) {
    return (
      <ScreenLayout onLeadingPress={navigation.goBack}>
        <Skeleton width={160} height={40} radiusValue={8} style={styles.skeleton} />
        <Skeleton height={240} radiusValue={12} style={styles.skeleton} />
      </ScreenLayout>
    );
  }

  if (isError || !entry) {
    return (
      <ScreenLayout onLeadingPress={navigation.goBack} scroll={false}>
        <EmptyState
          icon="alert-circle"
          title="We couldn't load this entry"
          actionLabel="Retry"
          onAction={() => { refetch(); }}
        />
      </ScreenLayout>
    );
  }

  const status = entryStatus(entry);

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={<Button label="Report a problem" variant="ghost" onPress={reportProblem} />}
    >
      <AmountHeader
        icon={entryIcon(entry)}
        caption={entryHeadline(entry)}
        amount={hidden ? MASKED_AMOUNT : formatNairaSigned(entry.amountKobo)}
        status={status.label}
        statusTone={status.tone}
      />
      <DetailList items={entryDetailRows(entry, links)} />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    alignSelf: 'center',
    marginTop: 24,
  },
});
