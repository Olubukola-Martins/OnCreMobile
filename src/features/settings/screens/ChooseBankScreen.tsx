import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Button, Divider, EmptyState, Icon, ListRow, ScreenLayout, ScreenTitle, SearchField, Skeleton } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { useBanks } from '../hooks';

function BankSeparator() {
  return <Divider inset={0} />;
}

export function ChooseBankScreen({ navigation, route }: RootStackScreenProps<'ChooseBank'>) {
  const { colors, spacing } = useTheme();
  const { data, isPending, isError, refetch } = useBanks();
  const [query, setQuery] = useState('');
  const selectedCode = route.params?.selectedCode;

  const banks = useMemo(() => {
    const list = data ?? [];
    const q = query.trim().toLowerCase();
    return q ? list.filter(b => b.name.toLowerCase().includes(q)) : list;
  }, [data, query]);

  return (
    <ScreenLayout
      scroll={false}
      contentStyle={styles.content}
      leading="close"
      onLeadingPress={navigation.goBack}
    >
      <ScreenTitle title="Choose your bank" titleVariant="h1" />
      <SearchField
        placeholder="Search banks"
        value={query}
        onChangeText={setQuery}
        containerStyle={{ marginTop: spacing.md }}
      />

      {isPending ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          {[0, 1, 2, 3, 4].map(i => (
            <Skeleton key={i} height={48} radiusValue={8} />
          ))}
        </View>
      ) : isError ? (
        <Button label="Retry" variant="secondary" style={{ marginTop: spacing.lg }} onPress={() => refetch()} />
      ) : (
        <FlatList
          data={banks}
          keyExtractor={bank => bank.code}
          style={styles.list}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={BankSeparator}
          ListEmptyComponent={
            <EmptyState
              fill={false}
              style={{ marginTop: spacing['2xl'] }}
              title="No banks match"
              description="Try a different spelling."
            />
          }
          renderItem={({ item }) => {
            const selected = item.code === selectedCode;
            return (
              <ListRow
                title={item.name}
                style={styles.row}
                trailing={
                  selected ? <Icon name="check" size={22} color={colors.brand.strong} /> : undefined
                }
                onPress={() =>
                  navigation.navigate('NewPayoutAccount', { bankCode: item.code, bankName: item.name })
                }
              />
            );
          }}
        />
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
  },
  list: {
    flex: 1,
    marginTop: 11,
  },
  row: {
    minHeight: 45,
    paddingVertical: 0,
  },
});
