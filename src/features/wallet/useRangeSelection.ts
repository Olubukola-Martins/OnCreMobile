import { useState } from 'react';

import { presetRange, type ISODateRange, type RangePreset } from './dateRanges';

/** Preset + custom range state, resolved to a concrete ISO range. */
export function useRangeSelection(initial: RangePreset = 'this_month', initialCustom?: ISODateRange) {
  const [preset, setPreset] = useState<RangePreset>(initial);
  const [custom, setCustom] = useState<ISODateRange>(initialCustom ?? presetRange('this_month'));
  const range: ISODateRange = preset === 'custom' ? custom : presetRange(preset);
  return { preset, setPreset, custom, setCustom, range };
}
