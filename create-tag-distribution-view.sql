-- Create tag_distribution view
-- This view aggregates form submission metrics grouped by tag

-- Drop the view if it exists
DROP VIEW IF EXISTS public.tag_distribution CASCADE;

-- Create the view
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

-- Verify the view was created
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'tag_distribution';
