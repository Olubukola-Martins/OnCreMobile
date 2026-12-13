import React, { useMemo, useState } from 'react';
import { SectionList, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';
import { ChipGroup, EmptyState, IconButton, Skeleton, Text, TextLink, TopBar } from '@/components';
import { showToast } from '@/store/toast';
import type { RootStackScreenProps } from '@/navigation/types';
import { NotificationDevBar } from '../components/NotificationDevBar';
import { NotificationGroupHeader, groupNotificationsByDay } from '../components/NotificationList';
import { NotificationRow } from '../components/NotificationRow';
import { useMarkAllNotificationsRead, useNotifications } from '../hooks';
import {
  NOTIFICATION_CATEGORIES,
  type Notification,
  type NotificationFilter,
} from '../types';
import { CATEGORY_LABEL } from '../notificationPresentation';

const FILTERS: ReadonlyArray<{ label: string; value: NotificationFilter }> = [
  { label: 'All', value: 'all' },
  ...NOTIFICATION_CATEGORIES.map(category => ({ label: CATEGORY_LABEL[category], value: category })),
];

function FeedSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
      {[0, 1, 2, 3].map(i => (
        <Skeleton key={i} height={48} radiusValue={12} />
      ))}
    </View>
  );
}

/**
 * Notifications (9.1 main, 9.1a wallet setup, 9.2 empty): a lightweight feed of
 * everything that has happened, filterable by Money / Cases / Credit / Security.
 * Each row opens the real thing (wallet entry, hold, case, credit or settings).
 */
export function NotificationsScreen({ navigation }: RootStackScreenProps<'Notifications'>) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  const [filter, setFilter] = useState<NotificationFilter>('all');
  const { view, data, refetch } = useNotifications({ filter });
  const markAllRead = useMarkAllNotificationsRead();

  const sections = useMemo(() => groupNotificationsByDay(data), [data]);
  const unreadCount = useMemo(() => data.filter(n => !n.read).length, [data]);
  // "Truly empty" = nothing at all for this business (9.2), not just nothing in
  // the current filter. The design hides Mark all read + filters in this state.
  const trulyEmpty = filter === 'all' && view.kind === 'ready' && data.length === 0;

  const openNotification = (notification: Notification) =>
    navigation.navigate('NotificationDetail', { notificationId: notification.id });

  const onMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => showToast('All caught up'),
    });
  };

  const header = (
    <View style={{ gap: spacing.sm, paddingBottom: spacing.xs }}>
      <View style={styles.titleRow}>
        <Text variant="h2" color="primary" accessibilityRole="header">
          Notifications
        </Text>
        {unreadCount > 0 && !markAllRead.isPending ? (
          <TextLink label="Mark all read" onPress={onMarkAllRead} />
        ) : null}
      </View>
      <ChipGroup options={FILTERS} value={filter} onChange={setFilter} />
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg.surface, paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <TopBar
        leading="back"
        onLeadingPress={navigation.goBack}
        right={
          <IconButton
            name="settings"
            accessibilityLabel="Notification settings"
            onPress={() => navigation.navigate('NotificationSettings')}
          />
        }
      />
      <SectionList
        sections={trulyEmpty ? [] : sections}
        keyExtractor={item => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingBottom: insets.bottom + spacing.xl,
        }}
        ListHeaderComponent={trulyEmpty ? undefined : header}
        renderSectionHeader={({ section }) => <NotificationGroupHeader title={section.title} />}
        renderItem={({ item }) => (
          <NotificationRow
            notification={item}
            // System/onboarding notices (wallet ready, BVN …) open nothing — the
            // design just records that they happened, so leave them untappable.
            onPress={item.target ? () => openNotification(item) : undefined}
          />
        )}
        ListEmptyComponent={
          view.kind === 'loading' ? (
            <FeedSkeleton />
          ) : view.kind === 'error' ? (
            <EmptyState
              fill={false}
              style={styles.error}
              icon="alert-circle"
              title="We couldn't load notifications"
              actionLabel="Retry"
              onAction={refetch}
            />
          ) : trulyEmpty ? (
            <EmptyState
              fill={false}
              style={styles.empty}
              icon="bell"
              title="You're all caught up"
              description="Payment, case updates and reminders will show up here."
            />
          ) : (
            <EmptyState
              fill={false}
              style={styles.error}
              title="Nothing here"
              description="No notifications in this filter."
            />
          )
        }
      />
      {__DEV__ ? <NotificationDevBar /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  empty: {
    marginTop: 96,
  },
  error: {
    marginTop: 64,
  },
});
