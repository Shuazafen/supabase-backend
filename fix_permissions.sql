-- Grant write permissions to authenticated users
-- Run this in Supabase SQL Editor to fix the 42501 error when inserting

GRANT INSERT, UPDATE, DELETE ON public.integration_tokens TO authenticated;

-- Ensure the sequence (if any) is accessible if using serial IDs (not applicable here as ID is UUID, but good practice)
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
