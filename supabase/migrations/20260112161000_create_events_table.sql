CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    location TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public read access
CREATE POLICY "Enable read access for all users" ON public.events
    FOR SELECT USING (true);

-- Create policy to allow authenticated insert (or service role)
-- For now, allowing public insert to match the open nature of some previous requests, 
-- but safely defaulting to service role is better unless specified.
-- The user asked for "create event function", usually implying an admin or backend process.
-- I will allow service role by default (implicit) and add a policy for authenticated users if needed later.
-- For simplicity and testing:
CREATE POLICY "Enable insert for authenticated users only" ON public.events
    FOR INSERT WITH CHECK (auth.role() = 'authenticated' OR auth.role() = 'service_role');
