-- Check the structure of the form_submissions table
-- This will show all columns that currently exist

SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'form_submissions'
ORDER BY ordinal_position;
