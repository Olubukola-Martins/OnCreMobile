import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Digit buffer for a custom keypad (PIN, SMS code). Calls `onComplete` once
 * when `length` digits are entered. Pair with <Keypad> + <PinDots>/<OtpInput>.
 */
export function useDigitEntry(length: number, onComplete?: (value: string) => void) {
  const [value, setValue] = useState('');
  const completeRef = useRef(onComplete);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (value.length === length) {
      completeRef.current?.(value);
    }
  }, [value, length]);

  const press = useCallback(
    (digit: string) => setValue(v => (v.length < length ? v + digit : v)),
    [length],
  );
  const remove = useCallback(() => setValue(v => v.slice(0, -1)), []);
  const reset = useCallback(() => setValue(''), []);

  return { value, setValue, press, remove, reset };
}
