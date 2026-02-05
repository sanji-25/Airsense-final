-- Create user_watchlists table to persist watchlist items and their order
CREATE TABLE public.user_watchlists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_id TEXT NOT NULL,
  name TEXT NOT NULL,
  flag TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, location_id)
);

-- Enable Row Level Security
ALTER TABLE public.user_watchlists ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own watchlist"
ON public.user_watchlists
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can add to their watchlist"
ON public.user_watchlists
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their watchlist"
ON public.user_watchlists
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete from their watchlist"
ON public.user_watchlists
FOR DELETE
USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX idx_user_watchlists_user_id ON public.user_watchlists(user_id);
CREATE INDEX idx_user_watchlists_position ON public.user_watchlists(user_id, position);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_watchlist_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_user_watchlists_updated_at
BEFORE UPDATE ON public.user_watchlists
FOR EACH ROW
EXECUTE FUNCTION public.update_watchlist_updated_at();