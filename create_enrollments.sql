-- Create enrollments table
CREATE TABLE IF NOT EXISTS "enrollments" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT,
  customer_email TEXT NOT NULL,
  course_slug TEXT NOT NULL,
  course_id TEXT,
  course_title TEXT,
  payment_status TEXT,
  payment_method TEXT,
  enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  stripe_session_id TEXT,
  -- Keeping original created_at/updated_at for standard housekeeping if needed, 
  -- though enrolled_at serves the primary purpose.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Index for faster lookups by email
CREATE INDEX IF NOT EXISTS idx_enrollments_customer_email ON "enrollments" (customer_email);
