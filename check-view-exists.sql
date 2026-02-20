-- Check if the submission_metrics_by_priority view exists
SELECT 
    schemaname,
    viewname,
    viewowner,
    definition
FROM pg_views
WHERE viewname = 'submission_metrics_by_priority'
  AND schemaname = 'public';

-- Also check if it exists in information_schema
SELECT 
    table_schema,
    table_name,
    table_type
FROM information_schema.tables
WHERE table_name = 'submission_metrics_by_priority'
  AND table_schema = 'public';

-- Check RLS policies on the view (if any)
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies
WHERE tablename = 'submission_metrics_by_priority';
