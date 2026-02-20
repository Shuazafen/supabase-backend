-- Create the user_behaviors table
CREATE TABLE IF NOT EXISTS public.user_behaviors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  behavior_type TEXT NOT NULL,
  score_value INTEGER DEFAULT 0,
  behavior_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.user_behaviors ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role full access
CREATE POLICY "Service role can do everything on user_behaviors"
  ON public.user_behaviors
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Create policy to allow authenticated users to insert their own behavior (optional, stricter is better)
-- For now, we assume this is primarily driven by backend/edge functions
