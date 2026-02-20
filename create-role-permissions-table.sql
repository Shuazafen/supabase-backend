-- Create role_permissions table for Role-Based Access Control (RBAC)
-- This table defines what permissions each role has

-- Drop if exists
DROP TABLE IF EXISTS public.role_permissions CASCADE;

-- Create the table
CREATE TABLE public.role_permissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('admin', 'custom user', 'customusers')),
  permission TEXT NOT NULL,
  resource TEXT, -- e.g., 'courses', 'jobs', 'users', 'forms'
  action TEXT CHECK (action IN ('create', 'read', 'update', 'delete', 'manage')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(role, permission, resource, action)
);

-- Enable RLS
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view role permissions"
ON public.role_permissions
FOR SELECT
USING (true);

CREATE POLICY "Only admins can manage role permissions"
ON public.role_permissions
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create indexes
CREATE INDEX idx_role_permissions_role ON public.role_permissions(role);
CREATE INDEX idx_role_permissions_resource ON public.role_permissions(resource);

-- Insert default permissions
INSERT INTO public.role_permissions (role, permission, resource, action) VALUES
  -- Admin permissions (full access)
  ('admin', 'manage_all', NULL, 'manage'),
  ('admin', 'manage_users', 'users', 'manage'),
  ('admin', 'manage_courses', 'courses', 'manage'),
  ('admin', 'manage_jobs', 'jobs', 'manage'),
  ('admin', 'manage_forms', 'forms', 'manage'),
  ('admin', 'manage_vouchers', 'vouchers', 'manage'),
  ('admin', 'view_analytics', 'analytics', 'read'),
  
  -- Custom user permissions (limited access)
  ('customusers', 'read_courses', 'courses', 'read'),
  ('customusers', 'read_jobs', 'jobs', 'read'),
  ('customusers', 'submit_forms', 'forms', 'create'),
  ('customusers', 'view_own_data', 'users', 'read')
ON CONFLICT (role, permission, resource, action) DO NOTHING;

-- Verify table creation
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'role_permissions';

-- Show sample data
SELECT * FROM public.role_permissions ORDER BY role, permission LIMIT 10;
