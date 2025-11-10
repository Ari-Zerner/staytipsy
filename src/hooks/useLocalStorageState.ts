import { useEffect, useRef, useState } from 'react';

export function useLocalStorageState<T>(key: string, initialValue: T) {
  const initialRef = useRef(initialValue);
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialRef.current;
    }

    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : initialRef.current;
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  return [state, setState] as const;
}
