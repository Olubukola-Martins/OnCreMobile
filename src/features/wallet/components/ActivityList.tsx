import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { dayGroupLabel } from '@/lib/dates';
import type { WalletEntry } from '../types';
import { ActivityRow } from './ActivityRow';

export type ActivitySection = { title: string; data: WalletEntry[] };

/** Group newest-first entries under Today / Yesterday / This week / week spans. */
export function groupEntriesByDay(entries: WalletEntry[], now: Date = new Date()): ActivitySection[] {
  const sections: ActivitySection[] = [];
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

export function ActivityGroupHeader({ title }: { title: string }) {
  return (
    <Text variant="caption" color="secondary" style={styles.groupTitle}>
      {title}
    </Text>
  );
}

export type ActivityListProps = {
  entries: WalletEntry[];
  hidden?: boolean;
  onPressEntry: (entry: WalletEntry) => void;
};

/** Short, non-virtualised grouped list (Wallet tab's latest 5). */
export function ActivityList({ entries, hidden, onPressEntry }: ActivityListProps) {
  const sections = useMemo(() => groupEntriesByDay(entries), [entries]);

  return (
    <View>
      {sections.map(section => (
        <View key={section.title}>
          <ActivityGroupHeader title={section.title} />
          {section.data.map(entry => (
            <ActivityRow key={entry.id} entry={entry} hidden={hidden} onPress={() => onPressEntry(entry)} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  groupTitle: {
    marginTop: 12,
    marginBottom: 2,
  },
});
