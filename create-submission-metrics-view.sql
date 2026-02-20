-- Create submission_metrics_by_priority view
-- This view aggregates form submission metrics grouped by priority

-- Drop the view if it exists
DROP VIEW IF EXISTS public.submission_metrics_by_priority CASCADE;

-- Create the view
CREATE VIEW public.submission_metrics_by_priority
WITH (security_invoker=on) AS
SELECT 
  priority,
  COUNT(*) AS total_submissions,
  COUNT(CASE WHEN status = 'resolved' THEN 1 END) AS resolved_count,
  COUNT(CASE WHEN status = 'archived' THEN 1 END) AS archived_count,
  COUNT(CASE WHEN sla_status = 'overdue' THEN 1 END) AS overdue_count,
  COUNT(CASE WHEN sla_status = 'met' OR status IN ('resolved', 'archived') THEN 1 END) AS sla_met_count,
  ROUND(AVG(EXTRACT(epoch FROM 
    CASE 
      WHEN status IN ('resolved', 'archived') AND last_updated_at IS NOT NULL 
      THEN last_updated_at - created_at 
    END) / 3600), 2) AS avg_resolution_hours
FROM form_submissions
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY priority;

-- Verify the view was created
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'submission_metrics_by_priority';
