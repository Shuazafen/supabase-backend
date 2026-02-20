-- Manual Enrollment Script for newtest@example.com
-- Run this in the Supabase SQL Editor

INSERT INTO enrollments (
  customer_email,
  customer_name,
  course_id,
  course_slug,
  course_title,
  payment_status,
  payment_method,
  enrolled_at
)
SELECT
  'newtest@example.com',
  'testuser', -- From token 'username'
  id,
  slug,
  name,
  'manual',
  'admin_override',
  now()
FROM courses
WHERE id = '03916510-c08f-43a2-b1f1-c773dd15e4fd';

-- Verify immediately
SELECT * FROM enrollments WHERE customer_email = 'newtest@example.com';
