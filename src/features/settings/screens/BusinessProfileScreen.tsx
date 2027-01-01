import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import {
  Button,
  FieldShell,
  ScreenLayout,
  ScreenTitle,
  SelectField,
  Skeleton,
  Text,
  TextField,
  TextFieldProps,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { showToast } from '@/store/toast';
import { useBusinessProfile, useSaveBusinessProfile } from '../hooks';
import { MOCK_OWNER_PHONE_SHORT } from '../mocks';

export function BusinessProfileScreen({ navigation }: RootStackScreenProps<'BusinessProfile'>) {
  const { spacing } = useTheme();
  const { data, isPending, isError, refetch } = useBusinessProfile();
  const save = useSaveBusinessProfile();

  const [businessType, setBusinessType] = useState('');
  const [town, setTown] = useState('');
  const [cac, setCac] = useState('');

  useEffect(() => {
    if (data) {
      setBusinessType(data.businessType);
      setTown(data.town);
      setCac(data.cacNumber ?? '');
    }
  }, [data]);

  const dirty =
    !!data && (businessType !== data.businessType || town !== data.town || cac !== (data.cacNumber ?? ''));

  const onSave = () =>
    save.mutate(
      { businessType, town, cacNumber: cac || null },
      { onSuccess: () => showToast('Profile saved') },
    );

  const cacProps: TextFieldProps = {
    label: 'CAC number (optional)',
    value: cac,
    onChangeText: setCac,
    autoCapitalize: 'characters',
  };

  return (
    <ScreenLayout
      contentStyle={styles.content}
      footerStyle={styles.footer}
      onLeadingPress={navigation.goBack}
      footer={
        <Button
          label="Save changes"
          disabled={!dirty}
          loading={save.isPending}
          onPress={onSave}
          style={styles.save}
        />
      }
    >
      <ScreenTitle title="Business profile" titleVariant="h1" />

      {isPending ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          <Skeleton height={332} radiusValue={12} />
        </View>
      ) : isError || !data ? (
        <Button label="Retry" variant="secondary" style={{ marginTop: spacing.md }} onPress={() => refetch()} />
      ) : (
        <View style={styles.fields}>
          <FieldShell label="Business name">
            <Text variant="bodyLarge" color="primary">
              {data.owner}
            </Text>
          </FieldShell>

          <SelectField
            label="Business type"
            value={businessType}
            onPress={() => showToast('Business type picker opens here')}
          />

          <SelectField
            label="State"
            value={town}
            onPress={() => showToast('State picker opens here')}
          />

          <TextField {...cacProps} />

          <FieldShell
            label="Owner's phone"
            helper="To change this number, call us."
            filled
            style={styles.phoneField}
          >
            <Text variant="bodyLarge" color="secondary">
              {MOCK_OWNER_PHONE_SHORT}
            </Text>
          </FieldShell>
        </View>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
  },
  fields: {
    marginTop: 18,
    gap: 15,
  },
  footer: {
    paddingHorizontal: 24,
  },
  phoneField: {
    marginTop: 1.5,
  },
  save: {
    marginBottom: 10,
  },
});
