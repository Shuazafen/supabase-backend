-- MASTER ROLE RECONCILIATION SCRIPT
-- This script fixes the "operator does not exist: text = app_role" error globally
-- It bridges the gap between text-based roles and enum-based roles

-- 1. Ensure all required roles exist in the app_role enum
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'app_role' AND e.enumlabel = 'customusers') THEN
        ALTER TYPE public.app_role ADD VALUE 'customusers';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'app_role' AND e.enumlabel = 'custom user') THEN
        ALTER TYPE public.app_role ADD VALUE 'custom user';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'app_role' AND e.enumlabel = 'developer') THEN
        ALTER TYPE public.app_role ADD VALUE 'developer';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'app_role' AND e.enumlabel = 'support') THEN
        ALTER TYPE public.app_role ADD VALUE 'support';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'app_role' AND e.enumlabel = 'marketer') THEN
        ALTER TYPE public.app_role ADD VALUE 'marketer';
    END IF;
END $$;

-- 2. Define implicit casts and COMPARISON OPERATORS
-- This is the most robust way to fix "operator does not exist: text = app_role"
CREATE OR REPLACE FUNCTION public.cast_text_to_app_role(n text) RETURNS public.app_role AS $$
BEGIN
  RETURN n::public.app_role;
EXCEPTION WHEN OTHERS THEN
  RETURN 'user'::public.app_role;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

DROP CAST IF EXISTS (text AS public.app_role);
CREATE CAST (text AS public.app_role) WITH FUNCTION public.cast_text_to_app_role(text) AS IMPLICIT;

-- Create explicit equality operators between text and app_role
CREATE OR REPLACE FUNCTION public.app_role_eq_text(r public.app_role, t text) RETURNS boolean AS $$ 
  SELECT r::text = t; 
$$ LANGUAGE SQL IMMUTABLE;

CREATE OR REPLACE FUNCTION public.text_eq_app_role(t text, r public.app_role) RETURNS boolean AS $$ 
  SELECT t = r::text; 
$$ LANGUAGE SQL IMMUTABLE;

-- Drop and recreate operators for text comparison
DO $$
BEGIN
    -- app_role = text
    IF NOT EXISTS (SELECT 1 FROM pg_operator WHERE oprname = '=' AND oprleft = 'public.app_role'::regtype AND oprright = 'text'::regtype) THEN
        CREATE OPERATOR public.= (LEFTARG = public.app_role, RIGHTARG = text, PROCEDURE = public.app_role_eq_text, COMMUTATOR = =);
    END IF;
    -- text = app_role
    IF NOT EXISTS (SELECT 1 FROM pg_operator WHERE oprname = '=' AND oprleft = 'text'::regtype AND oprright = 'public.app_role'::regtype) THEN
        CREATE OPERATOR public.= (LEFTARG = text, RIGHTARG = public.app_role, PROCEDURE = public.text_eq_app_role, COMMUTATOR = =);
    END IF;
END $$;

-- 3. Overload has_role to accept TEXT arguments
DROP FUNCTION IF EXISTS public.has_role(uuid, text) CASCADE;
CREATE OR REPLACE FUNCTION public.has_role(p_user_id UUID, p_role_text TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_exists boolean;
BEGIN
    -- 1. Check the new RBAC system (user_roles table)
    -- We use ::text = ::text to be absolutely immune to type mismatch errors
    IF EXISTS (
        SELECT 1 FROM public.user_roles 
        WHERE user_id = p_user_id AND role::text = p_role_text
    ) THEN
        RETURN TRUE;
    END IF;

    -- 2. Check the migrated "customusers" table (only if it exists)
    IF to_regclass('public.customusers') IS NOT NULL THEN
        EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.customusers WHERE id = $1 AND role::text = $2)')
        INTO v_exists USING p_user_id, p_role_text;
        IF v_exists THEN RETURN TRUE; END IF;
    END IF;

    -- 3. Check the migrated "users" table (only if it exists)
    IF to_regclass('public.users') IS NOT NULL THEN
        EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.users WHERE id = $1 AND role::text = $2)')
        INTO v_exists USING p_user_id, p_role_text;
        IF v_exists THEN RETURN TRUE; END IF;
    END IF;

    RETURN FALSE;
END;
$$;

-- 4. Re-verify the primary has_role function (app_role version)
DROP FUNCTION IF EXISTS public.has_role(uuid, public.app_role) CASCADE;
CREATE OR REPLACE FUNCTION public.has_role(p_user_id UUID, p_role public.app_role)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Just call the text-based version to keep logic in one place
    RETURN public.has_role(p_user_id, p_role::text);
END;
$$;

-- 5. Add 1-argument overloads for backwards compatibility and easier RLS usage
-- These automatically use the current authenticated user's ID
CREATE OR REPLACE FUNCTION public.has_role(p_role public.app_role)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN public.has_role(auth.uid(), p_role);
END;
$$;

CREATE OR REPLACE FUNCTION public.has_role(p_role_text TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN public.has_role(auth.uid(), p_role_text);
END;
$$;

-- 6. Grant permissions
GRANT USAGE ON TYPE public.app_role TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.has_role(public.app_role) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.has_role(text) TO authenticated, anon;

-- Verify
SELECT enumlabel FROM pg_enum JOIN pg_type ON pg_type.oid = pg_enum.enumtypid WHERE pg_type.typname = 'app_role';
