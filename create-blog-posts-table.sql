-- Create blog_posts_content table for the platform's blog
-- This table stores all blog articles, categories, and SEO metadata

-- Drop if exists
DROP TABLE IF EXISTS public.blog_posts_content CASCADE;

-- Create the table
CREATE TABLE public.blog_posts_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  featured_image_url TEXT,
  author_id UUID REFERENCES auth.users(id),
  author_name TEXT NOT NULL DEFAULT 'Titans Careers Team',
  category TEXT,
  tags TEXT[] DEFAULT '{}'::text[],
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.blog_posts_content ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view published blog posts"
ON public.blog_posts_content
FOR SELECT
USING (is_published = true OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can manage blog posts"
ON public.blog_posts_content
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create indexes
CREATE INDEX idx_blog_posts_slug ON public.blog_posts_content(slug);
CREATE INDEX idx_blog_posts_created_at ON public.blog_posts_content(created_at DESC);
CREATE INDEX idx_blog_posts_published ON public.blog_posts_content(is_published) WHERE is_published = true;

-- Seed initial data
INSERT INTO public.blog_posts_content (slug, title, content, excerpt, category, is_published, published_at) VALUES
  ('top-5-compliance-roles-2026', 'Top 5 Compliance Roles to Watch in 2026', '<p>The compliance landscape is shifting rapidly. Here are the roles that will define the next decade...</p>', 'Discover the most in-demand compliance roles for the coming years.', 'Career Advice', true, now()),
  ('how-to-start-in-cybersecurity', 'How to Start Your Career in Cybersecurity', '<p>Starting a career in cybersecurity doesn''t always require a CS degree. Here is your roadmap...</p>', 'A comprehensive guide for beginners looking to enter the cybersecurity field.', 'Cybersecurity', true, now()),
  ('aml-trends-digital-banking', 'AML Trends in Digital Banking', '<p>Digital banks face unique AML challenges. Learn how they are adapting with AI and technology...</p>', 'Exploring the latest trends and technologies in anti-money laundering for digital banks.', 'Compliance', true, now())
ON CONFLICT (slug) DO NOTHING;

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'blog_posts_content';
