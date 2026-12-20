import React from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { SegmentedControl, type SegmentedControlProps } from '@/components/SegmentedControl';

export type ChipGroupProps<T extends string> = SegmentedControlProps<T> & {
  /** Bleed the scroll area to the screen edge while keeping chips aligned with content. */
  edgeInset?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Horizontally scrollable filter chips (Activity filters). Wraps the existing
 * SegmentedControl so the chip look stays defined in one place.
 */
export function ChipGroup<T extends string>({ edgeInset, style, ...segmented }: ChipGroupProps<T>) {
  const { spacing } = useTheme();
  const inset = edgeInset ?? spacing.lg;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[{ marginHorizontal: -inset }, style]}
      contentContainerStyle={[styles.content, { paddingHorizontal: inset }]}
    >
      <SegmentedControl {...segmented} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
  },
});
