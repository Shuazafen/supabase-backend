-- Fix foreign key relationship between sla_alerts and form_submissions
-- This ensures PostgREST can properly join the tables

-- Check current constraints
SELECT 
    'Current foreign key constraints on sla_alerts:' as info;

SELECT
    tc.constraint_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.table_name = 'sla_alerts'
    AND tc.table_schema = 'public'
    AND tc.constraint_type = 'FOREIGN KEY';

-- Drop existing constraint if it exists with wrong name
DO $$
BEGIN
    -- Drop the constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE table_name = 'sla_alerts' 
        AND constraint_name = 'sla_alerts_submission_id_fkey'
    ) THEN
        ALTER TABLE public.sla_alerts 
        DROP CONSTRAINT sla_alerts_submission_id_fkey;
    END IF;
END $$;

-- Add foreign key constraint with proper name
ALTER TABLE public.sla_alerts
ADD CONSTRAINT sla_alerts_submission_id_fkey 
FOREIGN KEY (submission_id) 
REFERENCES public.form_submissions(id) 
ON DELETE CASCADE;

-- Create index for better performance (if not exists)
CREATE INDEX IF NOT EXISTS idx_sla_alerts_submission 
ON public.sla_alerts(submission_id);

-- Verify the constraint was created
SELECT 
    'Foreign key constraints after fix:' as info;

SELECT
    tc.constraint_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.table_name = 'sla_alerts'
    AND tc.table_schema = 'public'
    AND tc.constraint_type = 'FOREIGN KEY';
