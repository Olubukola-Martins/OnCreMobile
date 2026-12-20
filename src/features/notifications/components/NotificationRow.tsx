import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Avatar, IconCircle, ListRow, Text } from '@/components';
import { relativeTimeLabel } from '@/lib/dates';
import { notificationIcon } from '../notificationPresentation';
import type { Notification } from '../types';

export type NotificationRowProps = {
  notification: Notification;
  onPress?: () => void;
};

/**
 * One notification feed line (9.1). Leading is the counterparty's initials when
 * the notice is about a named business (the "CS" / "AM" badges in the design),
 * otherwise a category glyph. Bold title + plain body, time on the right and a
 * small dot while unread. Rows without an action are plain, not tappable.
 */
export function NotificationRow({ notification, onPress }: NotificationRowProps) {
  const { colors } = useTheme();
  const unread = !notification.read;

  return (
    <ListRow
      title={notification.title}
      description={notification.body}
      leading={
        notification.counterparty ? (
          <Avatar name={notification.counterparty} size={32} />
        ) : (
          <IconCircle name={notificationIcon(notification)} size={32} iconSize={16} />
        )
      }
      onPress={onPress}
      trailing={
        <View style={styles.trailing}>
          <Text variant="caption" color="tertiary">
            {relativeTimeLabel(notification.occurredAt)}
          </Text>
          {unread ? (
            <View
              accessibilityLabel="Unread"
              style={[styles.dot, { backgroundColor: colors.status.error.fg }]}
            />
          ) : null}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  trailing: {
    alignItems: 'flex-end',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
