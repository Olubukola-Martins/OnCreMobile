import React from 'react';

import { PhoneField, TextField } from '@/components';
import { ACCOUNT_NUMBER_LENGTH, PHONE_LENGTH } from '../constants';
import type { RecipientLookupType } from '../types';

export type RecipientFieldProps = {
  type: RecipientLookupType;
  value: string;
  onChange: (digits: string) => void;
  error?: string;
};

/** Account-number or phone input for Send (5.20), digits only, fixed length. */
export function RecipientField({ type, value, onChange, error }: RecipientFieldProps) {
  const clean = (t: string) => t.replace(/\D/g, '').slice(0, type === 'phone' ? PHONE_LENGTH : ACCOUNT_NUMBER_LENGTH);

  if (type === 'phone') {
    return (
      <PhoneField
        value={value}
        onChangeText={t => onChange(clean(t.replace(/^0/, '')))}
        error={error}
        autoFocus
        helper="Their phone number on OnCRE."
      />
    );
  }

  return (
    <TextField
      label="Account number"
      value={value}
      onChangeText={t => onChange(clean(t))}
      keyboardType="number-pad"
      maxLength={ACCOUNT_NUMBER_LENGTH}
      autoFocus
      error={error}
      helper="Their 10-digit OnCRE account number."
    />
  );
}
