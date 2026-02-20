-- Allow authenticated users to insert their own integration tokens
-- Run this in the Supabase SQL Editor

CREATE POLICY "Users can create own tokens"
  ON public.integration_tokens FOR INSERT
  TO authenticated
  WITH CHECK (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );
