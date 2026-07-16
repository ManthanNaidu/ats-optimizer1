import { useState, useCallback } from 'react';
import { analyzeATS } from '../utils/atsEngine';

/**
 * useAtsAnalyzer — state machine for the ATS analysis workflow.
 *
 * States: idle → loading → success | error
 *
 * @returns {{
 *   results: object|null,
 *   isLoading: boolean,
 *   error: string|null,
 *   analyze: (resume: string, jobDesc: string) => void,
 *   reset: () => void
 * }}
 */
export function useAtsAnalyzer() {
  const [results, setResults]   = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState(null);

  const analyze = useCallback((resumeText, jobDescText) => {
    setIsLoading(true);
    setError(null);
    setResults(null);

    // Use setTimeout to let React render the loading state before heavy computation
    setTimeout(() => {
      try {
        const analysisResult = analyzeATS(resumeText, jobDescText);
        setResults(analysisResult);
      } catch (err) {
        setError(err.message || 'An unexpected error occurred. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }, 50);
  }, []);

  const reset = useCallback(() => {
    setResults(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { results, isLoading, error, analyze, reset };
}
