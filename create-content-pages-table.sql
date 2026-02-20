-- Create content_pages table for dynamic CMS content
-- This table stores content for static pages, blog posts, and other dynamic sections

-- Drop if exists
DROP TABLE IF EXISTS public.content_pages CASCADE;

-- Create the table
CREATE TABLE public.content_pages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL, -- HTML or Markdown content
  excerpt TEXT,
  featured_image_url TEXT,
  meta_title TEXT,
  meta_description TEXT,
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  author_id UUID REFERENCES auth.users(id),
  category TEXT,
  tags TEXT[] DEFAULT '{}'::text[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.content_pages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view published content pages"
ON public.content_pages
FOR SELECT
USING (is_published = true OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can manage content pages"
ON public.content_pages
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create index for performance
CREATE INDEX idx_content_pages_slug ON public.content_pages(slug);
CREATE INDEX idx_content_pages_published ON public.content_pages(is_published) WHERE is_published = true;

-- Seed sample data
INSERT INTO public.content_pages (slug, title, content, excerpt, is_published, published_at, category) VALUES
  ('about-us', 'About Titans Careers', '<h1>About Titans Careers</h1><p>We empower professionals to launch their careers in high-demand fields.</p>', 'Learn more about our mission and vision.', true, now(), 'general'),
  ('privacy-policy', 'Privacy Policy', '<h1>Privacy Policy</h1><p>Your privacy is important to us.</p>', 'Our commitment to protecting your data.', true, now(), 'legal'),
  ('terms-of-service', 'Terms of Service', '<h1>Terms of Service</h1><p>By using our services, you agree to these terms.</p>', 'The rules for using our platform.', true, now(), 'legal')
ON CONFLICT (slug) DO NOTHING;

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'content_pages';
