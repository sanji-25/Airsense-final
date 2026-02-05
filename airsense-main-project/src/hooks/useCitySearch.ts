import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface CitySearchResult {
  uid: number;
  name: string;
  aqi: number | null;
  geo: [number, number] | null;
}

export const useCitySearch = () => {
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const searchCities = useCallback(async (keyword: string) => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    if (!keyword || keyword.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    abortControllerRef.current = new AbortController();

    try {
      const { data, error: fnError } = await supabase.functions.invoke('search-cities', {
        body: { keyword: keyword.trim() }
      });

      if (fnError) {
        console.error('Search cities error:', fnError);
        setError(fnError.message);
        setResults([]);
        return;
      }

      if (data?.error === 'invalid_api_key') {
        setError('API key invalid');
        setResults([]);
        return;
      }

      setResults(data?.cities ?? []);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return; // Ignore abort errors
      }
      console.error('Search error:', err);
      setError(err instanceof Error ? err.message : 'Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return {
    results,
    loading,
    error,
    searchCities,
    clearResults,
  };
};
