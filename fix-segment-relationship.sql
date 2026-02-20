-- Check and fix the foreign key constraint between scheduled_voucher_campaigns and subscriber_segments
-- This script ensures the relationship is properly recognized by PostgREST

-- First, let's check if the constraint exists
DO $$
BEGIN
    -- Check if the foreign key constraint exists
    IF EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu 
          ON tc.constraint_name = kcu.constraint_name
        WHERE tc.table_name = 'scheduled_voucher_campaigns'
          AND tc.constraint_type = 'FOREIGN KEY'
          AND kcu.column_name = 'segment_id'
    ) THEN
        RAISE NOTICE 'Foreign key constraint already exists';
    ELSE
        RAISE NOTICE 'Foreign key constraint does not exist, will create it';
        
        -- Add the foreign key constraint if it doesn't exist
        ALTER TABLE public.scheduled_voucher_campaigns
        ADD CONSTRAINT scheduled_voucher_campaigns_segment_id_fkey 
        FOREIGN KEY (segment_id) 
        REFERENCES public.subscriber_segments(id) 
        ON DELETE SET NULL;
    END IF;
END $$;

-- Create an index on segment_id for better query performance
CREATE INDEX IF NOT EXISTS idx_scheduled_campaigns_segment_id 
ON public.scheduled_voucher_campaigns(segment_id);
