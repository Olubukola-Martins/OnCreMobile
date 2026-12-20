import React from 'react';
import { StyleSheet } from 'react-native';

import { Text } from '@/components';
import { dayGroupLabel } from '@/lib/dates';
import type { Notification } from '../types';

export type NotificationSection = { title: string; data: Notification[] };

/** Group newest-first notifications under Today / Yesterday / This week / spans. */
export function groupNotificationsByDay(entries: Notification[], now: Date = new Date()): NotificationSection[] {
  const sections: NotificationSection[] = [];
  for (const entry of entries) {
    const title = dayGroupLabel(entry.occurredAt, now);
    const last = sections[sections.length - 1];
    if (last && last.title === title) {
      last.data.push(entry);
    } else {
      sections.push({ title, data: [entry] });
    }
  }
  return sections;
}

export function NotificationGroupHeader({ title }: { title: string }) {
  return (
    <Text variant="caption" color="secondary" style={styles.groupTitle}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  groupTitle: {
    marginTop: 12,
    marginBottom: 2,
  },
});
