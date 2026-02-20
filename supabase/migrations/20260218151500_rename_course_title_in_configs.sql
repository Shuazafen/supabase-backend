-- Migration: Rename display_name to course_title in course_configurations
-- Created: 2026-02-18

ALTER TABLE public.course_configurations 
RENAME COLUMN display_name TO course_title;

-- If there are any views or functions depending on this, they would need updates too.
-- Based on previous searches, no direct dependencies were found in the codebase.
