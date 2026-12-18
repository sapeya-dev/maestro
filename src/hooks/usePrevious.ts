import { useState } from 'react';

/**
 * Tracks the value from the previous committed render using React's state-during-render pattern (#62).
 */
export function usePrevious<T>(value: T): T | undefined {
  const [pair, setPair] = useState<{ current: T; previous: T | undefined }>({
    current: value,
    previous: undefined,
  });

  if (!Object.is(pair.current, value)) {
    setPair({ current: value, previous: pair.current });
  }

  return pair.previous;
}
