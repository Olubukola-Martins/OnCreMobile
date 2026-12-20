import React, { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Button } from '@/components/Button';
import type { IconName } from '@/components/Icon';
import { IconCircle, type IconCircleTone } from '@/components/IconCircle';
import { Text } from '@/components/Text';

export type EmptyStateProps = {
  icon?: IconName;
  iconTone?: IconCircleTone;
  title: string;
  description?: string;
  /** Optional inline action under the copy (e.g. "Retry"). */
  actionLabel?: string;
  onAction?: () => void;
  actionLoading?: boolean;
  /** Extra content under the copy. */
  children?: ReactNode;
  /** Fill and centre in the available space (default) or sit inline. */
  fill?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Centred icon + title + body: empty lists, first-load errors, "add X first". */
export function EmptyState({
  icon,
  iconTone = 'neutral',
  title,
  description,
  actionLabel,
  onAction,
  actionLoading = false,
  children,
  fill = true,
  style,
}: EmptyStateProps) {
  return (
    <View style={[styles.container, fill ? styles.fill : null, style]}>
      {icon ? <IconCircle name={icon} tone={iconTone} size={56} iconSize={28} style={styles.icon} /> : null}
      <Text variant="h3" color="primary" align="center">
        {title}
      </Text>
      {description ? (
        <Text variant="body" color="secondary" align="center" style={styles.body}>
          {description}
        </Text>
      ) : null}
      {children}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          loading={actionLoading}
          fullWidth={false}
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  fill: {
    flex: 1,
    justifyContent: 'center',
  },
  icon: {
    marginBottom: 20,
  },
  body: {
    marginTop: 8,
  },
  button: {
    marginTop: 24,
    paddingHorizontal: 48,
  },
});
