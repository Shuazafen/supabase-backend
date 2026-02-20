-- Add submitted_at column to form_submissions table if it doesn't exist
-- This fixes the error: column form_submissions.submitted_at does not exist

-- Check if the column exists first
DO $$
BEGIN
    -- Add submitted_at column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
          AND table_name = 'form_submissions' 
          AND column_name = 'submitted_at'
    ) THEN
        ALTER TABLE public.form_submissions 
        ADD COLUMN submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();
        
        -- Create index for performance
        CREATE INDEX IF NOT EXISTS idx_form_submissions_submitted_at 
        ON public.form_submissions(submitted_at DESC);
        
        RAISE NOTICE 'Column submitted_at added successfully';
    ELSE
        RAISE NOTICE 'Column submitted_at already exists';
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
  AND table_name = 'form_submissions'
  AND column_name IN ('submitted_at', 'created_at')
ORDER BY column_name;
