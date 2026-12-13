import React from 'react';

import { EmptyState } from '@/components/EmptyState';

export type HomeErrorStateProps = {
  onRetry: () => void;
  retrying?: boolean;
};

/** First load failed and there is no saved balance (design 4.7). */
export function HomeErrorState({ onRetry, retrying = false }: HomeErrorStateProps) {
  return (
    <EmptyState
      icon="alert-circle"
      title="We couldn't load your home"
      description="Check your connection and try again. Your money is safe."
      actionLabel="Retry"
      onAction={onRetry}
      actionLoading={retrying}
    />
  );
}
