-- Create form_type_distribution view
-- This view aggregates form submission metrics grouped by form type

-- Drop the view if it exists
DROP VIEW IF EXISTS public.form_type_distribution CASCADE;

-- Create the view
CREATE VIEW public.form_type_distribution
WITH (security_invoker=on) AS
SELECT 
  form_type,
  COUNT(*) AS total_submissions,
  COUNT(CASE WHEN status = 'resolved' THEN 1 END) AS resolved_count,
  COUNT(CASE WHEN status = 'in_progress' THEN 1 END) AS in_progress_count,
  COUNT(CASE WHEN status = 'new' THEN 1 END) AS new_count,
  ROUND(AVG(EXTRACT(epoch FROM 
    CASE 
      WHEN status = 'resolved' AND last_updated_at IS NOT NULL 
      THEN last_updated_at - created_at 
    END) / 3600), 2) AS avg_resolution_hours
FROM form_submissions
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY form_type;

-- Verify the view was created
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'form_type_distribution';
