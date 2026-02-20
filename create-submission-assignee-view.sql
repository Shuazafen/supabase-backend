-- Create submission_metrics_by_assignee view
-- This view aggregates form submission metrics grouped by assignee

-- Drop the view if it exists
DROP VIEW IF EXISTS public.submission_metrics_by_assignee CASCADE;

-- Create the view
CREATE VIEW public.submission_metrics_by_assignee
WITH (security_invoker=on) AS
SELECT 
  fs.assigned_to,
  COUNT(*) AS total_assigned,
  COUNT(CASE WHEN fs.status = 'resolved' THEN 1 END) AS resolved_count,
  COUNT(CASE WHEN fs.status = 'in_progress' THEN 1 END) AS in_progress_count,
  COUNT(CASE WHEN fs.sla_status = 'overdue' THEN 1 END) AS overdue_count,
  ROUND(AVG(EXTRACT(epoch FROM 
    CASE 
      WHEN fs.status = 'resolved' AND fs.last_updated_at IS NOT NULL 
      THEN fs.last_updated_at - fs.created_at 
    END) / 3600), 2) AS avg_resolution_hours
FROM form_submissions fs
WHERE fs.assigned_to IS NOT NULL
  AND fs.created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY fs.assigned_to;

-- Verify the view was created
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'submission_metrics_by_assignee';
