import { useState, useCallback, useRef } from 'react';
import type { BreachResult } from '../types';
import { checkBreachedPassword } from '../services/hibpService';

export function useBreachDetection() {
  const [result, setResult] = useState<BreachResult>({
    found: false,
    count: 0,
    loading: false,
    checked: false,
  });
  const lastChecked = useRef<string>('');

  const check = useCallback(async (password: string) => {
    if (!password || password === lastChecked.current) return;

    setResult(prev => ({ ...prev, loading: true, error: undefined }));
    lastChecked.current = password;

    try {
      const data = await checkBreachedPassword(password);
      setResult({ ...data, loading: false, checked: true });
    } catch (err) {
      setResult({
        found: false,
        count: 0,
        loading: false,
        checked: true,
        error: 'Failed to reach breach database. Check your internet connection.',
      });
    }
  }, []);

  const reset = useCallback(() => {
    lastChecked.current = '';
    setResult({ found: false, count: 0, loading: false, checked: false });
  }, []);

  return { result, check, reset };
}
