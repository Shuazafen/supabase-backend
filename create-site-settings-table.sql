-- Create site_settings table for global platform configuration
-- This table stores settings like contact info, social links, and SEO configuration

-- Drop if exists
DROP TABLE IF EXISTS public.site_settings CASCADE;

-- Create the table
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL, -- e.g., 'contact', 'social', 'seo', 'theme'
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view site settings"
ON public.site_settings
FOR SELECT
USING (true);

CREATE POLICY "Only admins can manage site settings"
ON public.site_settings
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create index
CREATE INDEX idx_site_settings_category ON public.site_settings(category ASC);

-- Seed initial settings
INSERT INTO public.site_settings (category, setting_key, setting_value, description) VALUES
  ('contact', 'contact_email', '"info@titanscareers.com"', 'Main contact email address'),
  ('contact', 'contact_phone', '"+44 20 1234 5678"', 'Main contact phone number'),
  ('social', 'linkedin_url', '"https://linkedin.com/company/titans-careers"', 'Official LinkedIn profile URL'),
  ('social', 'twitter_url', '"https://twitter.com/titanscareers"', 'Official Twitter/X profile URL'),
  ('seo', 'site_title', '"Titans Careers - Launch Your Compliance Career"', 'Global site title suffix'),
  ('seo', 'site_description', '"Industry-leading training for Compliance, AML, and Cybersecurity professionals."', 'Default meta description')
ON CONFLICT (setting_key) DO UPDATE SET
  setting_value = EXCLUDED.setting_value,
  updated_at = now();

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'site_settings';
