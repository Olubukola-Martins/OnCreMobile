import { addDays, formatDateSpan, monthLong, toISODate } from '@/lib/dates';

/** Preset periods shared by the Activity filter (5.9) and Statements (5.15). */
export type RangePreset = 'this_month' | 'last_month' | 'last_3_months' | 'custom';

export type ISODateRange = { from: string; to: string };

export function presetRange(preset: Exclude<RangePreset, 'custom'>, now: Date = new Date()): ISODateRange {
  const today = toISODate(now);
  switch (preset) {
    case 'this_month':
      return { from: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)), to: today };
    case 'last_month': {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = addDays(new Date(now.getFullYear(), now.getMonth(), 1), -1);
      return { from: toISODate(start), to: toISODate(end) };
    }
    case 'last_3_months':
      return { from: toISODate(new Date(now.getFullYear(), now.getMonth() - 2, 1)), to: today };
  }
}

export const PRESET_LABEL: Record<RangePreset, string> = {
  this_month: 'This month',
  last_month: 'Last month',
  last_3_months: 'Last 3 months',
  custom: 'Custom dates',
};

/** Statement wording with the dates in brackets: "This month (1 to 16 Nov)". */
export function presetLabelWithDates(preset: RangePreset, now: Date = new Date()): string {
  if (preset === 'custom') {
    return PRESET_LABEL.custom;
  }
  if (preset === 'last_month') {
    return `Last month (${monthLong(new Date(now.getFullYear(), now.getMonth() - 1, 1))})`;
  }
  const r = presetRange(preset, now);
  return `${PRESET_LABEL[preset]} (${formatDateSpan(r.from, r.to).replace(/ \d{4}$/, '')})`;
}
