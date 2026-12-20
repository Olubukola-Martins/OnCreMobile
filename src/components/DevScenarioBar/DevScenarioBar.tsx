import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Text } from '@/components/Text';

export type DevPill = {
  key: string;
  label: string;
  active: boolean;
  onPress: () => void;
};

export type DevScenarioBarProps = {
  pills: DevPill[];
};

/**
 * DEV-ONLY strip of pills to flip a screen between the design's states without
 * a backend. Callers gate it behind __DEV__.
 */
export function DevScenarioBar({ pills }: DevScenarioBarProps) {
  const { colors, radius } = useTheme();

  return (
    <View style={[styles.bar, { backgroundColor: colors.bg.surface, borderTopColor: colors.border.default }]}>
      <Text variant="caption" color="tertiary" style={styles.tag}>
        DEV
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
        {pills.map(pill => (
          <Pressable
            key={pill.key}
            onPress={pill.onPress}
            style={[
              styles.pill,
              {
                borderRadius: radius.full,
                backgroundColor: pill.active ? colors.brand.strong : colors.bg.secondary,
              },
            ]}
          >
            <Text
              variant="labelSmall"
              style={{ color: pill.active ? colors.text.onBrand : colors.text.secondary }}
            >
              {pill.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tag: {
    fontWeight: '700',
  },
  pills: {
    gap: 8,
    alignItems: 'center',
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});
