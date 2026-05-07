import { useState, useEffect, useCallback } from 'react';
import type { PasswordAnalysis } from '../types';
import { analyzePassword } from '../utils/passwordAnalyzer';

const DEBOUNCE_MS = 150;

export function usePasswordAnalysis(password: string) {
  const [analysis, setAnalysis] = useState<PasswordAnalysis>(() => analyzePassword(''));

  const runAnalysis = useCallback((pwd: string) => {
    setAnalysis(analyzePassword(pwd));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => runAnalysis(password), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [password, runAnalysis]);

  return analysis;
}
