-- Create course_configurations table
-- This table stores course-specific settings like names, duration, and session times

-- Drop if exists
DROP TABLE IF EXISTS public.course_configurations CASCADE;

-- Create the table
CREATE TABLE public.course_configurations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_slug TEXT NOT NULL UNIQUE,
  course_title TEXT NOT NULL,
  duration_weeks INTEGER NOT NULL,
  session_day TEXT NOT NULL,
  session_time TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.course_configurations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view course configurations"
ON public.course_configurations
FOR SELECT
USING (true);

CREATE POLICY "Only admins can manage course configurations"
ON public.course_configurations
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create index
CREATE INDEX idx_course_configurations_slug ON public.course_configurations(course_slug);

-- Seed data from migrations
INSERT INTO public.course_configurations (course_slug, display_name, duration_weeks, session_day, session_time) VALUES
  ('aml-kyc', 'AML/KYC Compliance', 8, 'Sunday', '7-9pm UK'),
  ('data-analysis', 'Data Analysis & Visualization', 8, 'Wednesday', '7-9pm UK'),
  ('cybersecurity', 'Cybersecurity Fundamentals', 10, 'Sunday', '6-8pm UK'),
  ('business-analysis', 'Business Analysis', 8, 'Sunday', '4-6pm UK'),
  ('crypto-compliance', 'Crypto Compliance', 6, 'Saturday', '10am-12pm UK'),
  ('data-privacy', 'Data Privacy & GDPR', 6, 'Saturday', '2-4pm UK'),
  ('digital-marketing', 'Digital Marketing', 8, 'Tuesday', '7-9pm UK')
ON CONFLICT (course_slug) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  duration_weeks = EXCLUDED.duration_weeks,
  session_day = EXCLUDED.session_day,
  session_time = EXCLUDED.session_time,
  updated_at = now();

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'course_configurations';

-- Show sample data
SELECT * FROM public.course_configurations ORDER BY display_name;
