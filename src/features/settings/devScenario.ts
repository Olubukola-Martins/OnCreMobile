import { create } from 'zustand';

export type PayoutLookupScenario = 'match' | 'mismatch' | 'not_found';

type SettingsDevState = {
  payoutLookup: PayoutLookupScenario;
  set: (patch: Partial<Omit<SettingsDevState, 'set'>>) => void;
};

export const useSettingsDevStore = create<SettingsDevState>(set => ({
  payoutLookup: 'match',
  set: patch => set(patch),
}));

export const settingsDev = () => useSettingsDevStore.getState();
