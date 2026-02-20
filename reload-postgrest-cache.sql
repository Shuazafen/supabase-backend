-- Force PostgREST to reload the schema cache
-- Run this if you're getting 404 errors for tables/views that exist

-- Send reload notification to PostgREST
NOTIFY pgrst, 'reload schema';

-- Verify all analytics views exist
SELECT 
    'Analytics views in database:' AS info;

SELECT 
    table_name,
    table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'submission_metrics_by_priority',
    'submission_metrics_by_assignee', 
    'form_type_distribution',
    'tag_distribution',
    'daily_submission_trends'
  )
ORDER BY table_name;
