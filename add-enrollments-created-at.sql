-- Add created_at column to enrollments table if it doesn't exist
-- This fixes the error: column enrollments.created_at does not exist

-- Check if the column exists first
DO $$
BEGIN
    -- Add created_at column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
          AND table_name = 'enrollments' 
          AND column_name = 'created_at'
    ) THEN
        ALTER TABLE public.enrollments 
        ADD COLUMN created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();
        
        -- Create index for performance
        CREATE INDEX IF NOT EXISTS idx_enrollments_created_at 
        ON public.enrollments(created_at DESC);
        
        RAISE NOTICE 'Column created_at added successfully to enrollments';
    ELSE
        RAISE NOTICE 'Column created_at already exists in enrollments';
    END IF;
END $$;

-- Verify the column now exists
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'enrollments'
  AND column_name = 'created_at';
