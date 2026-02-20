-- Create resource_registrations table
-- This table stores registrations for resource access

-- Drop if exists
DROP TABLE IF EXISTS public.resource_registrations CASCADE;

-- Create the table
CREATE TABLE public.resource_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  subscribe_to_newsletter BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.resource_registrations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Anyone can insert (since the endpoint is public)
CREATE POLICY "Anyone can insert resource registrations"
ON public.resource_registrations
FOR INSERT
WITH CHECK (true);

-- Only admins can view
CREATE POLICY "Only admins can view resource registrations"
ON public.resource_registrations
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create index for email
CREATE INDEX idx_resource_registrations_email ON public.resource_registrations(email);

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'resource_registrations';
