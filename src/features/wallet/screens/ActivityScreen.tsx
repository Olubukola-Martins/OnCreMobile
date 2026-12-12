import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, SectionList, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';
import { BottomSheet, Button, ChipGroup, EmptyState, Icon, Skeleton, Text, TextLink, TopBar } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSessionStore } from '@/store/session';
import { ActivityGroupHeader, groupEntriesByDay } from '../components/ActivityList';
import { ActivityRow } from '../components/ActivityRow';
import { RangePicker } from '../components/RangePicker';
import { PRESET_LABEL, type RangePreset } from '../dateRanges';
import { useActivity } from '../hooks';
import type { ActivityFilter, WalletEntry } from '../types';
import { useRangeSelection } from '../useRangeSelection';
import { formatDateSpan } from '@/lib/dates';

const FILTERS: { label: string; value: ActivityFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Money in', value: 'in' },
  { label: 'Money out', value: 'out' },
  { label: 'Commission', value: 'commission' },
  { label: 'On hold', value: 'on_hold' },
];

/** Activity (5.8): every ledger entry, filters, date range, infinite scroll. */
export function ActivityScreen({ navigation, route }: RootStackScreenProps<'WalletActivity'>) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const hidden = !useSessionStore(s => s.balanceVisible);

  const [filter, setFilter] = useState<ActivityFilter>(route.params?.filter ?? 'all');
  const applied = useRangeSelection();
  // Draft state for the sheet; only applied on "Show activity".
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftPreset, setDraftPreset] = useState<RangePreset>(applied.preset);
  const [draftCustom, setDraftCustom] = useState(applied.custom);

  const query = useActivity({ filter, ...applied.range });
  const entries = useMemo(() => query.data?.pages.flatMap(p => p.entries) ?? [], [query.data]);
  const sections = useMemo(() => groupEntriesByDay(entries), [entries]);

  const openEntry = (entry: WalletEntry) =>
    entry.kind === 'held_payment'
      ? navigation.navigate('WalletHold', { holdId: entry.holdId })
      : navigation.navigate('WalletEntry', { entryId: entry.id });

  const openSheet = () => {
    setDraftPreset(applied.preset);
    setDraftCustom(applied.custom);
    setSheetOpen(true);
  };

  const rangeLabel =
    applied.preset === 'custom' ? formatDateSpan(applied.range.from, applied.range.to) : PRESET_LABEL[applied.preset];

  const header = (
    <View style={{ gap: spacing.sm, paddingBottom: spacing.xs }}>
      <Text variant="h2" color="primary" accessibilityRole="header">
        Activity
      </Text>
      <ChipGroup options={FILTERS} value={filter} onChange={setFilter} />
      <View style={styles.rangeRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Date range: ${rangeLabel}. Change`}
          onPress={openSheet}
          hitSlop={8}
          style={styles.rangeButton}
        >
          <Icon name="calendar" size={16} color={colors.text.primary} />
          <Text variant="bodyStrong" color="primary">
            {rangeLabel}
          </Text>
          <Icon name="chevron-down" size={16} color={colors.text.primary} />
        </Pressable>
        <TextLink
          label="Get statement"
          onPress={() => navigation.navigate('WalletStatement', applied.range)}
        />
      </View>
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg.surface, paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <TopBar leading="back" onLeadingPress={navigation.goBack} />
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + spacing.xl }}
        ListHeaderComponent={header}
        renderSectionHeader={({ section }) => <ActivityGroupHeader title={section.title} />}
        renderItem={({ item }) => <ActivityRow entry={item} hidden={hidden} onPress={() => openEntry(item)} />}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) {
            query.fetchNextPage();
          }
        }}
        ListEmptyComponent={
          query.isPending ? (
            <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
              {[0, 1, 2, 3].map(i => (
                <Skeleton key={i} height={48} radiusValue={12} />
              ))}
            </View>
          ) : query.isError ? (
            <EmptyState
              fill={false}
              style={styles.empty}
              icon="alert-circle"
              title="We couldn't load your activity"
              actionLabel="Retry"
              onAction={() => { query.refetch(); }}
            />
          ) : (
            <EmptyState
              fill={false}
              style={styles.empty}
              title="Nothing here"
              description="No activity matches this filter and date range."
            />
          )
        }
        ListFooterComponent={
          query.isFetchingNextPage ? <ActivityIndicator style={styles.more} color={colors.text.secondary} /> : undefined
        }
      />

      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="Show activity from">
        <RangePicker
          preset={draftPreset}
          onPresetChange={setDraftPreset}
          custom={draftCustom}
          onCustomChange={setDraftCustom}
        />
        <Button
          label="Show activity"
          style={{ marginTop: spacing.lg }}
          onPress={() => {
            applied.setPreset(draftPreset);
            applied.setCustom(draftCustom);
            setSheetOpen(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rangeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  empty: {
    marginTop: 48,
  },
  more: {
    marginVertical: 16,
  },
});
