import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/session';
import {
  changeLoginPin,
  changePaymentPin,
  fetchBanks,
  fetchBusinessProfile,
  fetchPayoutAccount,
  fetchSecurityInfo,
  fetchSupport,
  fetchVerification,
  saveBusinessProfile,
  savePayoutAccount,
  setFaceId,
  type SavePayoutRequest,
} from './api';
import type { BusinessProfile, PayoutAccount, SecurityInfo } from './types';

export const settingsKeys = {
  all: (businessId: string) => ['settings', businessId] as const,
  verification: (businessId: string) => ['settings', businessId, 'verification'] as const,
  profile: (businessId: string) => ['settings', businessId, 'profile'] as const,
  security: (businessId: string) => ['settings', businessId, 'security'] as const,
  support: (businessId: string) => ['settings', businessId, 'support'] as const,
  banks: (businessId: string) => ['settings', businessId, 'banks'] as const,
  payout: (businessId: string) => ['settings', businessId, 'payout'] as const,
};

const useBusinessId = () => useSessionStore(s => s.activeBusinessId);

export function useVerification() {
  const businessId = useBusinessId();
  return useQuery({
    queryKey: settingsKeys.verification(businessId),
    queryFn: fetchVerification,
  });
}

export function useBusinessProfile() {
  const businessId = useBusinessId();
  return useQuery({
    queryKey: settingsKeys.profile(businessId),
    queryFn: fetchBusinessProfile,
  });
}

export function useSecurityInfo() {
  const businessId = useBusinessId();
  return useQuery({
    queryKey: settingsKeys.security(businessId),
    queryFn: fetchSecurityInfo,
  });
}

export function useSupport() {
  const businessId = useBusinessId();
  return useQuery({ queryKey: settingsKeys.support(businessId), queryFn: fetchSupport });
}

export function useBanks() {
  const businessId = useBusinessId();
  return useQuery({ queryKey: settingsKeys.banks(businessId), queryFn: fetchBanks });
}

export function usePayoutAccount() {
  const businessId = useBusinessId();
  return useQuery({ queryKey: settingsKeys.payout(businessId), queryFn: fetchPayoutAccount });
}

export function useSaveBusinessProfile() {
  const businessId = useBusinessId();
  const client = useQueryClient();
  const key = settingsKeys.profile(businessId);

  return useMutation({
    mutationFn: (patch: Partial<BusinessProfile>) => saveBusinessProfile(patch),
    onMutate: async patch => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<BusinessProfile>(key);
      client.setQueryData<BusinessProfile>(key, old => ({ ...(old ?? {}), ...patch }) as BusinessProfile);
      return { previous };
    },
    onError: (_err, _patch, context) => {
      if (context?.previous) {
        client.setQueryData(key, context.previous);
      }
    },
    onSettled: () => {
      client.invalidateQueries({ queryKey: key });
    },
  });
}

export function useSetFaceId() {
  const businessId = useBusinessId();
  const client = useQueryClient();
  const key = settingsKeys.security(businessId);

  return useMutation({
    mutationFn: (enabled: boolean) => setFaceId(enabled),
    onMutate: async enabled => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<SecurityInfo>(key);
      client.setQueryData<SecurityInfo>(key, old => (old ? { ...old, faceIdEnabled: enabled } : old));
      return { previous };
    },
    onError: (_err, _v, context) => {
      if (context?.previous) {
        client.setQueryData(key, context.previous);
      }
    },
    onSettled: () => {
      client.invalidateQueries({ queryKey: key });
    },
  });
}

export function useChangeLoginPin() {
  return useMutation({ mutationFn: (pin: string) => changeLoginPin(pin) });
}

export function useChangePaymentPin() {
  return useMutation({ mutationFn: (pin: string) => changePaymentPin(pin) });
}

export function useSavePayoutAccount() {
  const businessId = useBusinessId();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (req: SavePayoutRequest) => savePayoutAccount(req),
    onSuccess: (account: PayoutAccount) => {
      client.setQueryData(settingsKeys.payout(businessId), account);
    },
  });
}
