-- Create servers table
CREATE TABLE IF NOT EXISTS public.servers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    discord_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    icon_url TEXT,
    member_count INTEGER DEFAULT 0,
    online_count INTEGER DEFAULT 0,
    owner_id UUID REFERENCES auth.users(id),
    is_admin BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create RLS policies for servers
ALTER TABLE public.servers ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their admin servers" ON public.servers;
DROP POLICY IF EXISTS "Users can insert their own servers" ON public.servers;
DROP POLICY IF EXISTS "Users can update their own servers" ON public.servers;

CREATE POLICY "Users can view their admin servers" ON public.servers
    FOR SELECT USING (owner_id = auth.uid() OR is_admin = true);

CREATE POLICY "Users can insert their own servers" ON public.servers
    FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update their own servers" ON public.servers
    FOR UPDATE USING (owner_id = auth.uid());

