import React from 'react';
import { StyleSheet, View } from 'react-native';

import { DateRangeField, OptionList } from '@/components';
import { fromISODate, toISODate } from '@/lib/dates';
import { PRESET_LABEL, presetLabelWithDates, type ISODateRange, type RangePreset } from '../dateRanges';

const PRESETS: RangePreset[] = ['this_month', 'last_month', 'last_3_months', 'custom'];

export type RangePickerProps = {
  preset: RangePreset;
  onPresetChange: (preset: RangePreset) => void;
  /** Custom From/To, used when preset is `custom`. */
  custom: ISODateRange;
  onCustomChange: (range: ISODateRange) => void;
  /** Statement copy shows the dates next to the preset name. */
  showDates?: boolean;
};

/** Period list + custom From/To pickers — Activity sheet (5.9) and Statement (5.15). */
export function RangePicker({ preset, onPresetChange, custom, onCustomChange, showDates = false }: RangePickerProps) {
  return (
    <View style={styles.container}>
      <OptionList
        options={PRESETS.map(p => ({ value: p, label: showDates ? presetLabelWithDates(p) : PRESET_LABEL[p] }))}
        value={preset}
        onChange={onPresetChange}
      />
      {preset === 'custom' ? (
        <DateRangeField
          value={{ from: fromISODate(custom.from), to: fromISODate(custom.to) }}
          onChange={r => onCustomChange({ from: toISODate(r.from), to: toISODate(r.to) })}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
});
