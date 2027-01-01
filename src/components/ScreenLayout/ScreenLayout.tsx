import React, { type ReactElement, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type RefreshControlProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';
import { TopBar, type TopBarProps } from '@/components/TopBar';

export type ScreenLayoutProps = {
  /** Top bar leading affordance. `none` hides the bar entirely. */
  leading?: TopBarProps['leading'];
  onLeadingPress?: () => void;
  topBarRight?: ReactNode;
  /** Scrolls by default; set false for fixed layouts (keypads, results). */
  scroll?: boolean;
  /** Pinned under the content (primary + secondary actions). */
  footer?: ReactNode;
  /** Page background; flows use the white surface. */
  background?: 'surface' | 'canvas';
  refreshControl?: ReactElement<RefreshControlProps>;
  contentStyle?: StyleProp<ViewStyle>;
  footerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/**
 * Standard full-screen page for stack flows: safe area, top bar (back/close),
 * padded content and a footer that stays above the keyboard and home bar.
 */
export function ScreenLayout({
  leading = 'back',
  onLeadingPress,
  topBarRight,
  scroll = true,
  footer,
  background = 'surface',
  refreshControl,
  contentStyle,
  footerStyle,
  children,
}: ScreenLayoutProps) {
  const { colors, spacing, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const padded = { paddingHorizontal: spacing.lg };
  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[padded, { paddingBottom: spacing.xl }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, padded, contentStyle]}>{children}</View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg[background], paddingTop: insets.top }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {leading !== 'none' ? (
        <TopBar leading={leading} onLeadingPress={onLeadingPress} right={topBarRight} />
      ) : null}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
        {footer ? (
          <View
            style={[
              styles.footer,
              padded,
              { paddingBottom: Math.max(insets.bottom, spacing.md), gap: spacing.xs },
              footerStyle,
            ]}
          >
            {footer}
          </View>
        ) : (
          <View style={{ height: insets.bottom }} />
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  footer: {
    paddingTop: 12,
  },
});
