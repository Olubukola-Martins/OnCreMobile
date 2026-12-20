import { create } from 'zustand';

/**
 * App-wide transient message ("Copied"). Rendered once by <ToastHost> at the
 * root so any screen can call `showToast()` without owning UI for it.
 */
type ToastState = {
  message: string | null;
  /** Bumps on every show so repeated identical messages re-trigger. */
  id: number;
  show: (message: string) => void;
  hide: () => void;
};

export const useToastStore = create<ToastState>(set => ({
  message: null,
  id: 0,
  show: message => set(state => ({ message, id: state.id + 1 })),
  hide: () => set({ message: null }),
}));

/** Imperative helper for event handlers. */
export const showToast = (message: string) => useToastStore.getState().show(message);
