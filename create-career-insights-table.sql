-- Create career_insights table
-- This table stores submissions for career insights
-- 
-- Course Slug to Brevo Contact List ID Mapping:
-- aml-kyc -> 26
-- data-analysis -> 27
-- software-testing -> 28
-- data-privacy -> 29
-- digital-marketing -> 30
-- crypto-assets -> 31
-- cv-drafting -> 32
-- interview-preparation -> 33
-- cyber-security -> 34
-- business-analysis -> 35

-- Drop if exists
DROP TABLE IF EXISTS public.career_insights CASCADE;

-- Create the table
CREATE TABLE public.career_insights (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp_no TEXT NOT NULL,
  interested_course TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.career_insights ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Anyone can insert (since the endpoint is public)
CREATE POLICY "Anyone can insert career insights"
ON public.career_insights
FOR INSERT
WITH CHECK (true);

-- Only admins can view
CREATE POLICY "Only admins can view career insights"
ON public.career_insights
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create index for email
CREATE INDEX idx_career_insights_email ON public.career_insights(email);

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'career_insights';
