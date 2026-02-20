-- Create all missing analytics views
-- Run this single script to create both missing views at once

-- ============================================
-- 1. submission_metrics_by_assignee
-- ============================================
DROP VIEW IF EXISTS public.submission_metrics_by_assignee CASCADE;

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

-- ============================================
-- 2. form_type_distribution
-- ============================================
DROP VIEW IF EXISTS public.form_type_distribution CASCADE;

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

-- ============================================
-- 3. tag_distribution
-- ============================================
DROP VIEW IF EXISTS public.tag_distribution CASCADE;

CREATE VIEW public.tag_distribution
WITH (security_invoker=on) AS
SELECT 
  unnest(tags) AS tag,
  COUNT(*) AS tag_count,
  COUNT(CASE WHEN status = 'resolved' THEN 1 END) AS resolved_count,
  ROUND(AVG(EXTRACT(epoch FROM 
    CASE 
      WHEN status = 'resolved' AND last_updated_at IS NOT NULL 
      THEN last_updated_at - created_at 
    END) / 3600), 2) AS avg_resolution_hours
FROM form_submissions
WHERE tags IS NOT NULL 
  AND array_length(tags, 1) > 0
  AND created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY unnest(tags)
ORDER BY tag_count DESC;

-- ============================================
-- 4. daily_submission_trends
-- ============================================
DROP VIEW IF EXISTS public.daily_submission_trends CASCADE;

CREATE VIEW public.daily_submission_trends
WITH (security_invoker=on) AS
SELECT 
  DATE(created_at) AS submission_date,
  COUNT(*) AS total_submissions,
  COUNT(CASE WHEN status = 'resolved' THEN 1 END) AS resolved_count,
  COUNT(CASE WHEN sla_status = 'overdue' THEN 1 END) AS overdue_count,
  COUNT(CASE WHEN priority = 'high' THEN 1 END) AS high_priority_count,
  COUNT(CASE WHEN priority = 'medium' THEN 1 END) AS medium_priority_count,
  COUNT(CASE WHEN priority = 'low' THEN 1 END) AS low_priority_count
FROM form_submissions
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY DATE(created_at)
ORDER BY DATE(created_at) DESC;

-- ============================================
-- Verification
-- ============================================
SELECT 
  'Views created successfully. Verification:' AS message;

SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('submission_metrics_by_assignee', 'form_type_distribution', 'tag_distribution', 'daily_submission_trends')
ORDER BY table_name;
