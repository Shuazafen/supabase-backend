-- Make integration_tokens table public (REMOVE ALL RESTRICTIONS)
-- Run this in Supabase SQL Editor

-- 1. Disable Row Level Security (RLS)
ALTER TABLE public.integration_tokens DISABLE ROW LEVEL SECURITY;

-- 2. Grant full permissions to everyone (anon and authenticated)
GRANT ALL ON public.integration_tokens TO anon;
GRANT ALL ON public.integration_tokens TO authenticated;
GRANT ALL ON public.integration_tokens TO service_role;

-- 3. Notify schema cache reload to be safe
NOTIFY pgrst, 'reload schema';
