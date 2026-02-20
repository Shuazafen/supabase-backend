-- Fix for missing integration_tokens table
-- Run this in Supabase SQL Editor

-- 1. Create table
CREATE TABLE IF NOT EXISTS public.integration_tokens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  academy_user_id TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE public.integration_tokens ENABLE ROW LEVEL SECURITY;

-- 3. Create Policies

-- Allow Service Role full access (needed for Edge Functions)
DROP POLICY IF EXISTS "Service role can manage tokens" ON public.integration_tokens;
CREATE POLICY "Service role can manage tokens"
  ON public.integration_tokens FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow Users to read their own tokens
DROP POLICY IF EXISTS "Users can read own tokens" ON public.integration_tokens;
CREATE POLICY "Users can read own tokens"
  ON public.integration_tokens FOR SELECT
  TO authenticated
  USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- Grant access to authenticated and service_role (usually public has access by default but explicit is good)
GRANT ALL ON public.integration_tokens TO service_role;
GRANT SELECT ON public.integration_tokens TO authenticated;
