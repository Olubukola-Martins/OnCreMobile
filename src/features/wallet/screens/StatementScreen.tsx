import React from 'react';

import { useTheme } from '@/theme';
import { Button, InlineAlert, ScreenLayout, ScreenTitle } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { RangePicker } from '../components/RangePicker';
import { presetRange } from '../dateRanges';
import { useCreateStatement } from '../hooks';
import { useRangeSelection } from '../useRangeSelection';

/** Get a statement (5.15). Opened from the Wallet header or Activity with the same range. */
export function StatementScreen({ navigation, route }: RootStackScreenProps<'WalletStatement'>) {
  const { spacing } = useTheme();
  const incoming = route.params?.from && route.params?.to ? { from: route.params.from, to: route.params.to } : undefined;
  const thisMonth = presetRange('this_month');
  const startsCustom = !!incoming && (incoming.from !== thisMonth.from || incoming.to !== thisMonth.to);

  const selection = useRangeSelection(startsCustom ? 'custom' : 'this_month', incoming);
  const create = useCreateStatement();

  const submit = () =>
    create.mutate(selection.range, {
      onSuccess: () => navigation.replace('WalletStatementReady', selection.range),
    });

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={<Button label="Get statement" loading={create.isPending} onPress={submit} />}
    >
      <ScreenTitle title="Get a statement" subtitle="For your records, your accountant or a loan application." />
      <RangePicker
        showDates
        preset={selection.preset}
        onPresetChange={selection.setPreset}
        custom={selection.custom}
        onCustomChange={selection.setCustom}
      />
      {create.isError ? (
        <InlineAlert
          tone="error"
          style={{ marginTop: spacing.md }}
          message="We couldn't make your statement. Try again."
        />
      ) : null}
    </ScreenLayout>
  );
}
