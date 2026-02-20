-- Create testimonials_content table for student success stories
-- Supports text and video testimonials with display ordering

-- Drop if exists
DROP TABLE IF EXISTS public.testimonials_content CASCADE;

-- Create the table
CREATE TABLE public.testimonials_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name TEXT NOT NULL,
  student_role TEXT, -- e.g., "Compliance Officer at Barclays"
  student_image_url TEXT,
  testimonial_text TEXT,
  video_url TEXT, -- YouTube/Vimeo URL
  video_platform TEXT CHECK (video_platform IN ('youtube', 'vimeo', 'other')),
  course_slug TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) DEFAULT 5,
  display_order INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.testimonials_content ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view active testimonials"
ON public.testimonials_content
FOR SELECT
USING (is_active = true OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can manage testimonials"
ON public.testimonials_content
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create index
CREATE INDEX idx_testimonials_display_order ON public.testimonials_content(display_order ASC);
CREATE INDEX idx_testimonials_course ON public.testimonials_content(course_slug);

-- Seed sample data
INSERT INTO public.testimonials_content (student_name, student_role, testimonial_text, rating, display_order, is_featured) VALUES
  ('Sarah Johnson', 'AML Specialist', 'The AML/KYC course was a game-changer for my career. The practical projects were especially helpful.', 5, 1, true),
  ('Michael Chen', 'Data Analyst', 'Highly recommend the Data Analysis program. I landed a job within 2 months of finishing!', 5, 2, true),
  ('David Smith', 'Cybersecurity Lead', 'Great depth and expert instructors. The hands-on labs were top-notch.', 4, 3, false)
ON CONFLICT DO NOTHING;

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'testimonials_content';
