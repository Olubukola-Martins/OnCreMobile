import React, { useState } from 'react';

import { PinPad } from '@/components';
import { useDigitEntry } from '@/hooks/useDigitEntry';

export type PinChooseScreenProps = {
  title: string;
  subtitle: string;
  length: number;
  save: (pin: string) => Promise<void>;
  onSaved: () => void;
  onBack: () => void;
};

function pinProblem(pin: string): string | null {
  if (/^(\d)\1+$/.test(pin)) {
    return "Don't use the same digit repeatedly.";
  }
  for (const seq of ['0123456789', '9876543210']) {
    for (let i = 0; i + pin.length <= seq.length; i++) {
      if (seq.slice(i, i + pin.length) === pin) {
        return "Don't use numbers in a row like 1234.";
      }
    }
  }
  return null;
}

export function PinChooseScreen({
  title,
  subtitle,
  length,
  save,
  onSaved,
  onBack,
}: PinChooseScreenProps) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const buffer = useDigitEntry(length, async value => {
    const problem = pinProblem(value);
    if (problem) {
      setError(problem);
      buffer.reset();
      return;
    }
    setSaving(true);
    await save(value);
    setSaving(false);
    onSaved();
  });

  return (
    <PinPad
      title={title}
      subtitle={subtitle}
      length={length}
      filled={buffer.value.length}
      error={error}
      busy={saving}
      onBack={onBack}
      onKey={d => {
        setError(null);
        buffer.press(d);
      }}
      onDelete={buffer.remove}
    />
  );
}
