import React, { useState } from 'react';
import { StyleSheet } from 'react-native';

import { useTheme } from '@/theme';
import {
  Button,
  DetailList,
  EmptyState,
  IconCircle,
  ListRow,
  ScreenLayout,
  ScreenTitle,
  Skeleton,
} from '@/components';
import { MINUS, formatNairaShort } from '@/lib/currency';
import { formatDateSpan } from '@/lib/dates';
import type { RootStackScreenProps } from '@/navigation/types';
import { useActiveBusiness } from '@/store/session';
import { showToast } from '@/store/toast';
import { presentStatement } from '../statements/statementPdf';
import { useStatement } from '../hooks';

/**
 * Your statement (5.16): file + totals, then Share / Save to phone. Both write
 * the PDF to the cache and open the OS sheet, where the user picks Save to
 * Files (both platforms) or any other app.
 */
export function StatementReadyScreen({ navigation, route }: RootStackScreenProps<'WalletStatementReady'>) {
  const { spacing } = useTheme();
  const business = useActiveBusiness();
  const { from, to } = route.params;
  // Seeded by the Get statement mutation; only fetches if opened cold.
  const { data: statement, isPending, isError, refetch } = useStatement(from, to);
  const [preparing, setPreparing] = useState(false);

  const span = formatDateSpan(from, to);
  const fileName = `Statement ${span}.pdf`;

  const openSheet = async () => {
    if (!statement || preparing) {
      return;
    }
    setPreparing(true);
    try {
      await presentStatement(statement);
    } catch {
      showToast("Couldn't open the statement. Try again.");
    } finally {
      setPreparing(false);
    }
  };

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={
        statement ? (
          <>
            <Button label="Share" loading={preparing} onPress={openSheet} />
            <Button label="Save to phone" variant="ghost" onPress={openSheet} style={styles.ghost} />
          </>
        ) : undefined
      }
    >
      <ScreenTitle title="Your statement" subtitle={`${span}, ${business.name}`} />
      {isPending ? (
        <Skeleton height={280} radiusValue={12} style={{ marginTop: spacing.lg }} />
      ) : isError || !statement ? (
        <EmptyState
          fill={false}
          style={{ marginTop: spacing['4xl'] }}
          icon="alert-circle"
          title="We couldn't load your statement"
          actionLabel="Retry"
          onAction={() => {
            refetch();
          }}
        />
      ) : (
        <>
          <ListRow
            style={{ marginTop: spacing.sm }}
            leading={<IconCircle name="file-text" size={40} iconSize={20} />}
            title={fileName}
            description={`${statement.pages} pages · ${statement.entryCount} entries`}
          />
          <DetailList
            items={[
              { label: 'Opening balance', value: formatNairaShort(statement.openingKobo) },
              { label: 'Money in', value: `+${formatNairaShort(statement.moneyInKobo)}` },
              { label: 'Money out', value: `${MINUS}${formatNairaShort(statement.moneyOutKobo)}` },
              { label: 'Closing balance', value: formatNairaShort(statement.closingKobo) },
              { label: 'Of which on hold', value: formatNairaShort(statement.onHoldKobo), tone: 'muted' },
            ]}
          />
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  ghost: {
    paddingVertical: 12,
  },
});
