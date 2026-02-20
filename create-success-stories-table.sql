-- Create success_stories_content table for in-depth student case studies
-- This table stores detailed "before and after" stories of student careers

-- Drop if exists
DROP TABLE IF EXISTS public.success_stories_content CASCADE;

-- Create the table
CREATE TABLE public.success_stories_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name TEXT NOT NULL,
  title TEXT NOT NULL, -- e.g., "From Retail to Compliance Officer at Barclays"
  summary TEXT, -- Short blurb for previews
  content TEXT NOT NULL, -- The full story content (HTML/Markdown)
  student_image_url TEXT,
  company_name TEXT,
  company_logo_url TEXT,
  before_salary TEXT, -- Optional, for impact metrics
  after_salary TEXT, -- Optional, for impact metrics
  course_slug TEXT,
  display_order INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.success_stories_content ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view published success stories"
ON public.success_stories_content
FOR SELECT
USING (is_published = true OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can manage success stories"
ON public.success_stories_content
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create index
CREATE INDEX idx_success_stories_display_order ON public.success_stories_content(display_order ASC);
CREATE INDEX idx_success_stories_course ON public.success_stories_content(course_slug);

-- Seed sample data
INSERT INTO public.success_stories_content (student_name, title, summary, content, company_name, is_featured, is_published, published_at) VALUES
  ('James Wilson', 'Transitioned to Anti-Financial Crime Associate', 'James was working in customer service before joining Titans Careers.', '<p>James leveraged the AML masterclass to pivot his career...</p>', 'HSBC', true, true, now()),
  ('Emily Davis', 'Now a Junior Data Analyst', 'Emily transformed her career from administration to data.', '<p>Emily masterfully transitioned using our 12-week program...</p>', 'Monzo', true, true, now())
ON CONFLICT DO NOTHING;

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'success_stories_content';
