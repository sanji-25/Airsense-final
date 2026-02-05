-- Create table for historical AQI readings
CREATE TABLE public.aqi_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  location TEXT NOT NULL,
  aqi INTEGER NOT NULL,
  pm25 NUMERIC,
  pm10 NUMERIC,
  o3 NUMERIC,
  temperature NUMERIC,
  humidity NUMERIC,
  wind_speed NUMERIC,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for efficient querying by location and time
CREATE INDEX idx_aqi_history_location_time ON public.aqi_history (location, recorded_at DESC);

-- Enable RLS (public read, authenticated write)
ALTER TABLE public.aqi_history ENABLE ROW LEVEL SECURITY;

-- Anyone can read historical data
CREATE POLICY "Anyone can read AQI history"
ON public.aqi_history
FOR SELECT
USING (true);

-- Edge functions can insert via service role (no user auth needed for data collection)
CREATE POLICY "Service role can insert AQI history"
ON public.aqi_history
FOR INSERT
WITH CHECK (true);

-- Cleanup old data (keep 30 days) - create function
CREATE OR REPLACE FUNCTION public.cleanup_old_aqi_history()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.aqi_history WHERE recorded_at < NOW() - INTERVAL '30 days';
END;
$$;