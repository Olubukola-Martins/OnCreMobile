import React from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme, type TypographyVariant } from '@/theme';
import { Keypad } from '@/components/Keypad';
import { PinDots } from '@/components/Otp';
import { ScreenLayout } from '@/components/ScreenLayout';
import { ScreenTitle } from '@/components/ScreenTitle';
import { Text } from '@/components/Text';

export type PinPadProps = {
  title: string;
  subtitle: string;
  length: number;
  filled: number;
  titleVariant?: TypographyVariant;
  subtitleSpacing?: number;
  dotsSpacing?: number;
  contentStyle?: StyleProp<ViewStyle>;
  error?: string | null;
  busy?: boolean;
  disabled?: boolean;
  onKey: (digit: string) => void;
  onDelete: () => void;
  onBack: () => void;
};

export function PinPad({
  title,
  subtitle,
  length,
  filled,
  titleVariant = 'h2',
  subtitleSpacing,
  dotsSpacing,
  contentStyle,
  error,
  busy = false,
  disabled = false,
  onKey,
  onDelete,
  onBack,
}: PinPadProps) {
  const { colors, spacing } = useTheme();

  return (
    <ScreenLayout onLeadingPress={onBack} scroll={false} contentStyle={contentStyle}>
      <ScreenTitle title={title} subtitle={subtitle} titleVariant={titleVariant} subtitleSpacing={subtitleSpacing} />
      <View style={[styles.dots, { marginTop: dotsSpacing ?? spacing.xl }]}>
        <PinDots length={length} filled={filled} error={!!error && filled === 0} />
        {busy ? <ActivityIndicator color={colors.text.secondary} /> : null}
      </View>
      {error ? (
        <Text variant="caption" align="center" style={{ color: colors.status.error.fg, marginTop: spacing.sm }}>
          {error}
        </Text>
      ) : null}
      <View style={styles.spacer} />
      <Keypad disabled={busy || disabled} onPressKey={onKey} onDelete={onDelete} />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  dots: {
    alignItems: 'center',
    gap: 12,
  },
  spacer: {
    flex: 1,
  },
});
