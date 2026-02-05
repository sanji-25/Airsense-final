-- Create table to store ML predictions for accuracy tracking
CREATE TABLE public.aqi_predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  location TEXT NOT NULL,
  predicted_aqi INTEGER NOT NULL,
  predicted_for TIMESTAMP WITH TIME ZONE NOT NULL,
  actual_aqi INTEGER,
  confidence NUMERIC,
  model_version TEXT DEFAULT '2.0.0',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  verified_at TIMESTAMP WITH TIME ZONE
);

-- Index for efficient lookups
CREATE INDEX idx_aqi_predictions_location_time ON public.aqi_predictions (location, predicted_for DESC);
CREATE INDEX idx_aqi_predictions_unverified ON public.aqi_predictions (location, predicted_for) WHERE actual_aqi IS NULL;

-- Enable RLS
ALTER TABLE public.aqi_predictions ENABLE ROW LEVEL SECURITY;

-- Public read access for viewing accuracy
CREATE POLICY "Anyone can read predictions"
ON public.aqi_predictions FOR SELECT USING (true);

-- Service role insert/update for edge functions
CREATE POLICY "Service can insert predictions"
ON public.aqi_predictions FOR INSERT WITH CHECK (true);

CREATE POLICY "Service can update predictions"
ON public.aqi_predictions FOR UPDATE USING (true);

-- Cleanup old predictions (keep 7 days)
CREATE OR REPLACE FUNCTION public.cleanup_old_predictions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.aqi_predictions WHERE created_at < NOW() - INTERVAL '7 days';
END;
$$;