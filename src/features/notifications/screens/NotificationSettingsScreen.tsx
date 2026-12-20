import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { BottomSheet, Button, Card, Divider, Icon, ListRow, ScreenLayout, ScreenTitle, Skeleton, Switch, Text } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { useNotificationSettings, useSaveNotificationSettings } from '../hooks';
import type { NotificationSettings } from '../types';

type ToggleKey = keyof NotificationSettings;

/**
 * Notification settings (9.5). Money and Security are always on — they can't be
 * turned off (design note). Push and SMS rows carry their own switches; the
 * "Alert stays on" sheet (9.6) opens when a locked row is tapped.
 */
export function NotificationSettingsScreen({ navigation }: RootStackScreenProps<'NotificationSettings'>) {
  const { spacing } = useTheme();
  const { data: settings, isPending, isError, refetch } = useNotificationSettings();
  const save = useSaveNotificationSettings();
  const [alertSheetOpen, setAlertSheetOpen] = useState(false);

  const toggle = (key: ToggleKey) => (value: boolean) => save.mutate({ [key]: value });

  return (
    <>
      <ScreenLayout onLeadingPress={navigation.goBack}>
        <ScreenTitle
          title="Notification settings"
          subtitle="Choose how case updates and reminders reach you. Money and security alerts can't be turned off."
        />

        {isPending ? (
          <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
            <Skeleton height={120} radiusValue={12} />
            <Skeleton height={160} radiusValue={12} />
          </View>
        ) : isError || !settings ? (
          <Button label="Retry" variant="secondary" style={{ marginTop: spacing.lg }} onPress={() => { refetch(); }} />
        ) : (
          <>
            {/* Always on — locked rows explain themselves with a padlock. */}
            <SectionLabel text="Always on" />
            <Card padding="md" bordered>
              <ListRow
                title="Money in and out"
                description="Payments, withdrawals and holds"
                leadingIcon="wallet"
                trailing={<LockIcon />}
                onPress={() => setAlertSheetOpen(true)}
              />
              <Divider inset={52} />
              <ListRow
                title="Security"
                description="Sign-ins, PIN and payout account changes"
                leadingIcon="shield-check"
                trailing={<LockIcon />}
                onPress={() => setAlertSheetOpen(true)}
              />
              <Divider inset={52} />
              <ListRow
                title="Actions you need to take"
                description="Disputes, offers and deadlines"
                leadingIcon="clock"
                trailing={<LockIcon />}
                onPress={() => setAlertSheetOpen(true)}
              />
            </Card>

            <SectionLabel text="Push notifications" />
            <Card padding="md" bordered>
              <ListRow
                title="Case updates"
                description="Calls made, promises to pay, status changes"
                trailing={
                  <Switch
                    value={settings.caseUpdates}
                    onValueChange={toggle('caseUpdates')}
                    accessibilityLabel="Case updates push notifications"
                  />
                }
              />
              <Divider inset={0} />
              <ListRow
                title="Credit reminders"
                description="Before a credit is due"
                trailing={
                  <Switch
                    value={settings.creditReminders}
                    onValueChange={toggle('creditReminders')}
                    accessibilityLabel="Credit reminder push notifications"
                  />
                }
              />
              <Divider inset={0} />
              <ListRow
                title="Tips and news"
                description="New features and offers"
                trailing={
                  <Switch
                    value={settings.tipsAndNews}
                    onValueChange={toggle('tipsAndNews')}
                    accessibilityLabel="Tips and news push notifications"
                  />
                }
              />
            </Card>

            <SectionLabel text="SMS" />
            <Card padding="md" bordered>
              <ListRow
                title="Case updates"
                description="Texts to 0803 ••• 4521"
                trailing={
                  <Switch
                    value={settings.smsCaseUpdates}
                    onValueChange={toggle('smsCaseUpdates')}
                    accessibilityLabel="Case update SMS"
                  />
                }
              />
              <Divider inset={0} />
              <ListRow
                title="Credit reminders"
                description="Before a credit is due"
                trailing={
                  <Switch
                    value={settings.smsCreditReminders}
                    onValueChange={toggle('smsCreditReminders')}
                    accessibilityLabel="Credit reminder SMS"
                  />
                }
              />
            </Card>

            <Text variant="caption" color="tertiary" style={{ marginTop: spacing.md }}>
              Whatever you turn off, every notice still shows in Notifications.
            </Text>
          </>
        )}
      </ScreenLayout>

      <BottomSheet
        visible={alertSheetOpen}
        onClose={() => setAlertSheetOpen(false)}
        title="This alert stays on"
        subtitle="Money and security alerts tell you when money moves or someone changes your account, so they can't be turned off."
      >
        <Button label="Got it" onPress={() => setAlertSheetOpen(false)} />
      </BottomSheet>
    </>
  );
}

function LockIcon() {
  const { colors } = useTheme();
  return <Icon name="lock" size={18} color={colors.text.tertiary} />;
}

function SectionLabel({ text }: { text: string }) {
  return (
    <Text variant="bodyStrong" color="secondary" style={styles.sectionLabel}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    marginTop: 24,
    marginBottom: 8,
  },
});
