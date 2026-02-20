
-- Create enrollments table
CREATE TABLE IF NOT EXISTS public.enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_email TEXT NOT NULL,
    course_slug TEXT NOT NULL,
    course_title TEXT,
    price DECIMAL(10, 2),
    stripe_session_id TEXT,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_enrollments_customer_email ON public.enrollments(customer_email);
CREATE INDEX IF NOT EXISTS idx_enrollments_course_slug ON public.enrollments(course_slug);

-- Enable RLS
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own enrollments" 
    ON public.enrollments 
    FOR SELECT 
    USING (auth.jwt() ->> 'email' = customer_email);

CREATE POLICY "Admins can manage all enrollments" 
    ON public.enrollments 
    FOR ALL 
    TO authenticated 
    USING (public.has_role('admin'::public.app_role));
