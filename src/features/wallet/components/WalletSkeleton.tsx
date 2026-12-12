import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Skeleton } from '@/components';

/** Placeholder until the first balance returns (same rhythm as Home 4.3). */
export function WalletSkeleton() {
  const { colors, radius, spacing } = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.card, { backgroundColor: colors.bg.inverse, borderRadius: radius.lg, padding: spacing.md }]}>
        <Skeleton onInverse width={90} height={16} radiusValue={6} />
        <Skeleton onInverse width={200} height={36} radiusValue={8} style={styles.gap} />
        <Skeleton onInverse width={140} height={14} radiusValue={6} style={styles.gapLarge} />
      </View>
      <View style={styles.tiles}>
        {[0, 1, 2].map(i => (
          <Skeleton key={i} width={48} height={48} radiusValue={24} />
        ))}
      </View>
      <Skeleton width={120} height={20} radiusValue={6} style={styles.gapLarge} />
      {[0, 1, 2].map(i => (
        <Skeleton key={i} height={48} radiusValue={12} style={styles.gap} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  card: {},
  tiles: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 24,
  },
  gap: {
    marginTop: 12,
  },
  gapLarge: {
    marginTop: 24,
  },
});
