import { useEffect, useState } from 'react';

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

type Validator<T> = (value: unknown) => value is T;

export function loadStoredValue<T>(
  key: string,
  fallback: T,
  validator?: Validator<T>,
) {
  if (typeof window === 'undefined') {
    return cloneValue(fallback);
  }

  const raw = window.localStorage.getItem(key);

  if (!raw) {
    return cloneValue(fallback);
  }

  try {
    const parsed = JSON.parse(raw) as unknown;

    if (validator && !validator(parsed)) {
      window.localStorage.removeItem(key);
      return cloneValue(fallback);
    }

    return parsed as T;
  } catch {
    window.localStorage.removeItem(key);
    return cloneValue(fallback);
  }
}

export function usePersistentState<T>(
  key: string,
  fallback: T,
  validator?: Validator<T>,
) {
  const [value, setValue] = useState<T>(() =>
    loadStoredValue(key, fallback, validator),
  );

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, validator, value]);

  return [value, setValue] as const;
}
