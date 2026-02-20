-- Comprehensive fix for scheduled_voucher_campaigns relationships
-- This ensures both voucher and segment relationships work properly with PostgREST

-- Check current constraints
SELECT 
    'Current foreign key constraints on scheduled_voucher_campaigns:' as info;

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
WHERE tc.table_name = 'scheduled_voucher_campaigns'
    AND tc.table_schema = 'public'
    AND tc.constraint_type = 'FOREIGN KEY'
ORDER BY tc.constraint_name;

-- Drop existing constraints if they exist with wrong names
DO $$
BEGIN
    -- Drop the constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE table_name = 'scheduled_voucher_campaigns' 
        AND constraint_name = 'scheduled_voucher_campaigns_segment_id_fkey'
    ) THEN
        ALTER TABLE public.scheduled_voucher_campaigns 
        DROP CONSTRAINT scheduled_voucher_campaigns_segment_id_fkey;
    END IF;
    
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE table_name = 'scheduled_voucher_campaigns' 
        AND constraint_name = 'scheduled_voucher_campaigns_voucher_id_fkey'
    ) THEN
        ALTER TABLE public.scheduled_voucher_campaigns 
        DROP CONSTRAINT scheduled_voucher_campaigns_voucher_id_fkey;
    END IF;
END $$;

-- Add foreign key constraints with proper names
ALTER TABLE public.scheduled_voucher_campaigns
ADD CONSTRAINT scheduled_voucher_campaigns_voucher_id_fkey 
FOREIGN KEY (voucher_id) 
REFERENCES public.vouchers(id) 
ON DELETE CASCADE;

ALTER TABLE public.scheduled_voucher_campaigns
ADD CONSTRAINT scheduled_voucher_campaigns_segment_id_fkey 
FOREIGN KEY (segment_id) 
REFERENCES public.subscriber_segments(id) 
ON DELETE SET NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_scheduled_campaigns_voucher_id 
ON public.scheduled_voucher_campaigns(voucher_id);

CREATE INDEX IF NOT EXISTS idx_scheduled_campaigns_segment_id 
ON public.scheduled_voucher_campaigns(segment_id);

-- Verify the constraints were created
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
WHERE tc.table_name = 'scheduled_voucher_campaigns'
    AND tc.table_schema = 'public'
    AND tc.constraint_type = 'FOREIGN KEY'
ORDER BY tc.constraint_name;
