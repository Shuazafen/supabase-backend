-- Rename user_behavior table to user_behaviors (plural)
-- This ensures consistency with the migration and makes the API endpoint match expectations

-- Rename the table
ALTER TABLE public.user_behavior RENAME TO user_behaviors;

-- Update the RLS policies (they should automatically follow the table rename)
-- But let's verify by checking if any policies need updating

-- Verify the rename was successful
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'user_behaviors';

-- Verify indexes and constraints also moved
SELECT
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'user_behaviors';
