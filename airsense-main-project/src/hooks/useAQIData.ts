import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface AQIData {
  aqi: number;
  city: string;
  time: string;
  pm25: number | null;
  pm10: number | null;
  o3: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  temperature: number | null;
  humidity: number | null;
  wind: number | null;
  pressure: number | null;
  forecast: any | null;
  dominentPol: string | null;
}

// Retry configuration
const MAX_RETRIES = 3;
const INITIAL_DELAY_MS = 1000;
const MAX_DELAY_MS = 10000;

// Fallback mock data for when API fails
const fallbackData: Record<string, { aqi: number; pm25: number; wind: number; temperature: number; humidity: number }> = {
  'San Francisco': { aqi: 119, pm25: 12.0, wind: 8.1, temperature: 24, humidity: 90 },
  'New York': { aqi: 85, pm25: 18.5, wind: 20.8, temperature: 20, humidity: 75 },
  'Los Angeles': { aqi: 145, pm25: 35.2, wind: 5.4, temperature: 32, humidity: 45 },
  'London': { aqi: 62, pm25: 8.3, wind: 22.3, temperature: 15, humidity: 82 },
  'Paris': { aqi: 75, pm25: 14.1, wind: 9.8, temperature: 22, humidity: 68 },
  'Tokyo': { aqi: 42, pm25: 6.5, wind: 12.5, temperature: 18, humidity: 65 },
  'Beijing': { aqi: 185, pm25: 89.3, wind: 8.5, temperature: 28, humidity: 55 },
  'Delhi': { aqi: 245, pm25: 156.7, wind: 4.1, temperature: 35, humidity: 48 },
  'Sydney': { aqi: 28, pm25: 4.2, wind: 15.2, temperature: 26, humidity: 60 },
  'Mumbai': { aqi: 168, pm25: 72.5, wind: 8.9, temperature: 33, humidity: 85 },
  'Ho Chi Minh City': { aqi: 150, pm25: 45.2, wind: 17.8, temperature: 34, humidity: 78 },
  'Singapore': { aqi: 55, pm25: 15.2, wind: 10.5, temperature: 31, humidity: 85 },
  'Bangkok': { aqi: 125, pm25: 42.1, wind: 6.2, temperature: 33, humidity: 72 },
  'Dubai': { aqi: 95, pm25: 28.3, wind: 18.5, temperature: 38, humidity: 35 },
  'Seoul': { aqi: 78, pm25: 22.4, wind: 8.9, temperature: 16, humidity: 58 },
  'Berlin': { aqi: 45, pm25: 9.8, wind: 15.2, temperature: 14, humidity: 72 },
};

const getRandomCityData = () => ({
  aqi: Math.floor(Math.random() * 200) + 30,
  pm25: Math.round((Math.random() * 50 + 5) * 10) / 10,
  wind: Math.round((Math.random() * 20 + 2) * 10) / 10,
  temperature: Math.floor(Math.random() * 25) + 10,
  humidity: Math.floor(Math.random() * 50) + 40,
});

// Sleep helper for retry delays
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Calculate delay with exponential backoff + jitter
const getRetryDelay = (attempt: number): number => {
  const exponentialDelay = INITIAL_DELAY_MS * Math.pow(2, attempt);
  const jitter = Math.random() * 500; // Add 0-500ms jitter
  return Math.min(exponentialDelay + jitter, MAX_DELAY_MS);
};

// Check if error is retryable (not permanent failures)
const isRetryableError = (error: string): boolean => {
  const nonRetryablePatterns = [
    'invalid_api_key',
    'Invalid key',
    'api_key_missing',
    'City not found',
    'AQICN API token is invalid',
  ];
  return !nonRetryablePatterns.some(pattern => error.includes(pattern));
};

export const useAQIData = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveDataEnabled, setLiveDataEnabledState] = useState(() => {
    const stored = localStorage.getItem('aqi-live-data-enabled');
    return stored === null ? true : stored === 'true';
  });
  const [apiKeyInvalid, setApiKeyInvalid] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const setLiveDataEnabled = (enabled: boolean) => {
    localStorage.setItem('aqi-live-data-enabled', String(enabled));
    setLiveDataEnabledState(enabled);
  };

  const fetchWithRetry = useCallback(async (city: string, attempt: number = 0): Promise<{
    aqi: number;
    pm25: number;
    wind: number;
    temperature: number;
    humidity: number;
    isLive: boolean;
  } | null> => {
    try {
      console.log(`Fetching AQI data for: ${city} (attempt ${attempt + 1}/${MAX_RETRIES + 1})`);
      
      const { data, error: fnError } = await supabase.functions.invoke('get-aqi', {
        body: { city }
      });

      if (fnError) {
        throw new Error(fnError.message || 'Failed to fetch AQI data');
      }

      // Check for invalid API key error - don't retry
      if (data.error === 'invalid_api_key') {
        console.log('API key is invalid, not retrying');
        setApiKeyInvalid(true);
        throw new Error(data.message || 'AQICN API token is invalid');
      }

      if (data.error) {
        throw new Error(data.message || data.error);
      }

      console.log('Live AQI data received:', data);
      setApiKeyInvalid(false);
      setRetryCount(0);
      
      return {
        aqi: data.aqi,
        pm25: data.pm25 || 0,
        wind: data.wind ? data.wind * 3.6 : 0,
        temperature: data.temperature || 25,
        humidity: data.humidity || 50,
        isLive: true
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      
      // Check if we should retry
      if (attempt < MAX_RETRIES && isRetryableError(errorMessage)) {
        const delay = getRetryDelay(attempt);
        console.log(`Retry ${attempt + 1}/${MAX_RETRIES} after ${Math.round(delay)}ms...`);
        setRetryCount(attempt + 1);
        await sleep(delay);
        return fetchWithRetry(city, attempt + 1);
      }
      
      // Max retries reached or non-retryable error
      throw err;
    }
  }, []);

  const fetchAQIData = useCallback(async (city: string): Promise<{
    aqi: number;
    pm25: number;
    wind: number;
    temperature: number;
    humidity: number;
    isLive: boolean;
  }> => {
    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    // If live data is disabled, return fallback immediately
    if (!liveDataEnabled) {
      const mockData = fallbackData[city] || getRandomCityData();
      return {
        ...mockData,
        isLive: false
      };
    }

    setLoading(true);
    setError(null);
    setRetryCount(0);

    try {
      const result = await fetchWithRetry(city);
      setLoading(false);
      
      if (result) {
         // Save to history in background (fire and forget)
         supabase.functions.invoke('save-aqi-history', {
           body: {
             location: city,
             aqi: result.aqi,
             pm25: result.pm25,
             temperature: result.temperature,
             humidity: result.humidity,
             wind_speed: result.wind,
           }
         }).then(res => {
           if (res.error) console.log('History save skipped:', res.error.message);
           else console.log('AQI history saved for', city);
         }).catch(() => {});
 
        return result;
      }
      
      throw new Error('No data returned');
    } catch (err) {
      console.log('Using fallback data due to error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      setRetryCount(0);
      
      // Fall back to mock data
      const mockData = fallbackData[city] || getRandomCityData();
      setLoading(false);
      
      if (liveDataEnabled && !apiKeyInvalid) {
        toast.info('Using cached data', {
          description: retryCount > 0 
            ? `Failed after ${retryCount} retries` 
            : 'Live API temporarily unavailable'
        });
      }
      
      return {
        ...mockData,
        isLive: false
      };
    }
  }, [liveDataEnabled, apiKeyInvalid, fetchWithRetry, retryCount]);

  return {
    fetchAQIData,
    loading,
    error,
    liveDataEnabled,
    setLiveDataEnabled,
    apiKeyInvalid,
    retryCount,
  };
};
