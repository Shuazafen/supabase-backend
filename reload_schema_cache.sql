-- Force PostgREST to reload the schema cache
-- Run this in the Supabase SQL Editor if you've created a table but still get "Could not find the table" errors.

NOTIFY pgrst, 'reload schema';
