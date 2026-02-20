-- Fix user_behaviors schema missing defaults and constraints

-- 1. Fix ID column (add generation default, backfill, make not null)
ALTER TABLE public.user_behaviors ALTER COLUMN id SET DEFAULT gen_random_uuid();
UPDATE public.user_behaviors SET id = gen_random_uuid() WHERE id IS NULL;
ALTER TABLE public.user_behaviors ALTER COLUMN id SET NOT NULL;

-- 2. Fix score_value (default to 0)
ALTER TABLE public.user_behaviors ALTER COLUMN score_value SET DEFAULT 0;
UPDATE public.user_behaviors SET score_value = 0 WHERE score_value IS NULL;

-- 3. Fix behavior_data (default to empty json object)
ALTER TABLE public.user_behaviors ALTER COLUMN behavior_data SET DEFAULT '{}'::jsonb;
UPDATE public.user_behaviors SET behavior_data = '{}'::jsonb WHERE behavior_data IS NULL;

-- 4. Ensure Primary Key exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_behaviors_pkey') THEN
        ALTER TABLE public.user_behaviors ADD PRIMARY KEY (id);
    END IF;
END $$;
