import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export function useLocalStorageCallback<T>(key: string, initial: T) {
  const [value, setValue] = useLocalStorage<T>(key, initial);
  const update = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setValue((prev) =>
        typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater,
      );
    },
    [setValue],
  );
  return [value, update] as const;
}
