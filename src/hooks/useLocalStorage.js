import { useState, useEffect } from 'react';

/**
 * Persists state to localStorage, syncing on every change.
 * Falls back gracefully if localStorage is unavailable.
 *
 * @param {string} key - localStorage key
 * @param {any} initialValue - default value if key not found
 * @returns {[any, Function]} [storedValue, setter]
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage errors (e.g., private browsing quota exceeded)
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
