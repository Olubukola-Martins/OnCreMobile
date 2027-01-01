import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import {
  BottomSheet,
  Button,
  Divider,
  IconCircle,
  ListRow,
  ScreenLayout,
  ScreenTitle,
  Skeleton,
  Switch,
  Text,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { showToast } from '@/store/toast';
import { useSecurityInfo, useSetFaceId } from '../hooks';

export function SecurityScreen({ navigation }: RootStackScreenProps<'Security'>) {
  const { spacing } = useTheme();
  const { data, isPending, isError, refetch } = useSecurityInfo();
  const setFaceId = useSetFaceId();
  const [faceIdSheetOpen, setFaceIdSheetOpen] = useState(false);

  const toggleFaceId = (enabled: boolean) => {
    if (!enabled) {
      setFaceIdSheetOpen(true);
      return;
    }
    setFaceId.mutate(true, { onSuccess: () => showToast('Face ID is on') });
  };

  const lastSignInParts = (data?.lastSignIn ?? 'This phone').split(' · ');
  const lastSignInPlace = lastSignInParts[0] ?? 'This phone';
  const lastSignInDetail = lastSignInParts.slice(1).join(' · ');

  return (
    <>
      <ScreenLayout contentStyle={styles.content} onLeadingPress={navigation.goBack}>
        <ScreenTitle title="Security" titleVariant="h1" />

        {isPending ? (
          <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
            <Skeleton height={280} radiusValue={12} />
          </View>
        ) : isError || !data ? (
          <Button label="Retry" variant="secondary" style={{ marginTop: spacing.md }} onPress={() => refetch()} />
        ) : (
          <>
            <View style={styles.list}>
              <ListRow
                title="Change login PIN"
                description={data.loginPinHint}
                showChevron
                trailingGap={12}
                style={styles.row}
                onPress={() => navigation.navigate('ChangeLoginPinCurrent')}
              />
              <Divider />
              <ListRow
                title="Change payment PIN"
                description={data.paymentPinHint}
                showChevron
                trailingGap={12}
                style={styles.row}
                onPress={() => navigation.navigate('ChangePaymentPinCurrent')}
              />
              <Divider />
              <ListRow
                title="Sign in with Face ID"
                description="Money actions still ask for your PIN"
                style={styles.row}
                trailing={
                  <Switch
                    value={data.faceIdEnabled}
                    onValueChange={toggleFaceId}
                    accessibilityLabel="Sign in with Face ID"
                  />
                }
              />
            </View>

            <Text variant="caption" color="secondary" style={styles.sectionLabel}>
              Last sign in
            </Text>

            <ListRow
              title={lastSignInPlace}
              description={lastSignInDetail}
              style={styles.lastRow}
              leading={<IconCircle name="smartphone" size={40} />}
            />
          </>
        )}
      </ScreenLayout>

      <BottomSheet
        visible={faceIdSheetOpen}
        onClose={() => setFaceIdSheetOpen(false)}
        title="Turn off Face ID?"
        subtitle="You'll type your login PIN every time instead. You can turn Face ID back on here any time."
      >
        <View style={{ gap: spacing.xs }}>
          <Button
            label="Turn off Face ID"
            onPress={() => {
              setFaceId.mutate(false, { onSuccess: () => showToast('Face ID is off') });
              setFaceIdSheetOpen(false);
            }}
          />
          <Button label="Keep it on" variant="secondary" onPress={() => setFaceIdSheetOpen(false)} />
        </View>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
  },
  list: {
    marginTop: 18,
  },
  row: {
    paddingVertical: 14,
  },
  sectionLabel: {
    marginTop: 23,
    marginBottom: 28,
  },
  lastRow: {
    paddingVertical: 14,
  },
});
